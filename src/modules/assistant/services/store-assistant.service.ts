import { ForbiddenException, Inject, Injectable } from '@nestjs/common';
import type { StoreMembershipContext } from '@/common/guards/store-membership.guard';
import { StoreAssistantAction } from '@/common/enums';
import type { AssistantCommandDto } from '../dto';
import { AiService } from '@/common/abstracts';
import {
  storeAssistantChatQuestions,
  storeAssistantQuestions,
} from '../questions/store-assistant.questions';
import { StoreAssistantActionsService } from './store-assistant-actions.service';
import type { AssistantHeaders } from '../types';
import {
  assistantResultLimit,
  getCommandHelp,
  lowStockThreshold,
  storeAssistantCommands,
  storeReadActions,
} from '../commands/assistant-command-catalog';
import {
  normalizeAssistantCommand,
  type AssistantFields,
} from '../commands/assistant-command-fields';
import { AssistantConversationService } from './assistant-conversation.service';
import { extractEmail } from '@/common/utils';
import {
  ASSISTANT_REPOSITORY,
  type IAssistantRepository,
} from '../interfaces/repos';

type StoreAction = keyof typeof storeAssistantCommands;

const todayOrders = {
  label: "Show today's orders",
  example: "Show today's orders",
};
const lowStock = {
  label: 'Find Products low in stock',
  example: 'Which products are low in stock?',
};

@Injectable()
export class StoreAssistantService {
  constructor(
    private readonly aiService: AiService,
    private readonly storeAssistantActionsService: StoreAssistantActionsService,
    private readonly conversation: AssistantConversationService,
    @Inject(ASSISTANT_REPOSITORY) private readonly repo: IAssistantRepository,
  ) {}

  async executeCommand(
    dto: AssistantCommandDto,
    context: StoreMembershipContext,
    headers: AssistantHeaders,
    sessionId: string,
  ) {
    const scope = `store:${sessionId}:${context.storeId}`;
    const execute = (action: string, { email }: AssistantFields) =>
      this.storeAssistantActionsService.executeAction(
        action as StoreAction,
        email,
        context,
        headers,
      );
    if (
      dto.mode === 'answer' ||
      dto.mode === 'confirm' ||
      dto.mode === 'cancel'
    ) {
      return this.conversation.resume(
        scope,
        storeAssistantCommands,
        dto,
        execute,
      );
    }

    const active = context.status === 'active';
    const help = getCommandHelp(dto.command, {
      [storeReadActions.TODAY_ORDERS]: todayOrders,
      ...(active ? { [storeReadActions.LOW_STOCK]: lowStock } : {}),
      ...storeAssistantCommands,
    });
    if (help) return help;

    const request = normalizeAssistantCommand(dto.command);
    if (
      [
        normalizeAssistantCommand(todayOrders.example),
        "today's orders",
        'show orders today',
      ].includes(request)
    ) {
      return this.read(storeReadActions.TODAY_ORDERS, context, dto.timeZone);
    }
    if (
      [
        normalizeAssistantCommand(lowStock.example),
        'low stock',
        'show low stock',
      ].includes(request)
    ) {
      return this.read(storeReadActions.LOW_STOCK, context);
    }

    const state = {
      command: dto.command,
      context:
        'The command is a store-management request for the authenticated current store.',
    };
    const action =
      dto.mode === 'start'
        ? (
            await this.aiService.decide({
              state,
              questions: storeAssistantChatQuestions,
            })
          ).answers.action.choice
        : (
            await this.aiService.decide({
              state,
              questions: storeAssistantQuestions,
            })
          ).answers.action.choice;

    if (action === StoreAssistantAction.SOME_OTHER_ACTION) {
      return {
        action,
        status: 'failed' as const,
        message:
          'This command is unavailable. Use /commands to see supported actions.',
      };
    }
    if (
      action === storeReadActions.TODAY_ORDERS ||
      action === storeReadActions.LOW_STOCK
    ) {
      return this.read(action, context, dto.timeZone);
    }

    return dto.mode === 'start'
      ? this.conversation.start(
          scope,
          storeAssistantCommands,
          action,
          dto.command,
          execute,
        )
      : execute(action, { email: extractEmail(dto.command) });
  }

  private async read(
    action: (typeof storeReadActions)[keyof typeof storeReadActions],
    context: StoreMembershipContext,
    timeZone = 'UTC',
  ) {
    if (action === storeReadActions.TODAY_ORDERS) {
      const orders = await this.repo.findTodayOrders(context.storeId, timeZone);
      return {
        action,
        status: 'completed' as const,
        message:
          orders.length > assistantResultLimit
            ? `Showing the ${assistantResultLimit} most recent orders today (${timeZone}).`
            : `Orders today (${timeZone}): ${orders.length}.`,
        links: orders.slice(0, assistantResultLimit).map(({ id, status }) => ({
          href: `/manage/orders/${id}`,
          label: `Order ${id} · ${status.replaceAll('_', ' ')}`,
        })),
      };
    }
    if (context.status !== 'active')
      throw new ForbiddenException(
        'Select an active Store to check inventory.',
      );
    const variants = await this.repo.findLowStock(context.storeId);
    return {
      action,
      status: 'completed' as const,
      message:
        variants.length > assistantResultLimit
          ? `Showing the ${assistantResultLimit} lowest-stock variants (${lowStockThreshold} available units or fewer).`
          : `Tracked variants with ${lowStockThreshold} available units or fewer: ${variants.length}.`,
      links: variants
        .slice(0, assistantResultLimit)
        .map(({ productId, name, sku, available }) => ({
          href: `/manage/products/${productId}`,
          label: `${name} · ${sku} · ${available} available`,
        })),
    };
  }
}
