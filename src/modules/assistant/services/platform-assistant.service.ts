import { Injectable } from '@nestjs/common';
import { AssistantCommandDto } from '../dto';
import { PlatformAssistantAction } from '@/common/enums';
import { AiService } from '@/common/abstracts';
import { platformAssistantQuestions } from '../questions/platform-assistant.questions';
import { PlatformAssistantActionsService } from './platform-assistant-actions.service';
import type { AssistantHeaders } from '../types';
import {
  getCommandHelp,
  platformAssistantCommands,
} from '../commands/assistant-command-catalog';
import {
  normalizeAssistantCommand,
  readAssistantFields,
  type AssistantFields,
} from '../commands/assistant-command-fields';
import { AssistantConversationService } from './assistant-conversation.service';

type PlatformAction = keyof typeof platformAssistantCommands;

@Injectable()
export class PlatformAssistantService {
  constructor(
    private readonly aiService: AiService,
    private readonly platformAssistantActionsService: PlatformAssistantActionsService,
    private readonly conversation: AssistantConversationService,
  ) {}

  async executeCommand(
    dto: AssistantCommandDto,
    headers: AssistantHeaders,
    actorId: string,
    sessionId: string,
  ) {
    const scope = `platform:${sessionId}`;
    const execute = (action: string, fields: AssistantFields) =>
      this.platformAssistantActionsService.executeAction(
        action as PlatformAction,
        fields,
        headers,
        actorId,
      );
    if (
      dto.mode === 'answer' ||
      dto.mode === 'confirm' ||
      dto.mode === 'cancel'
    ) {
      return this.conversation.resume(
        scope,
        platformAssistantCommands,
        dto,
        execute,
      );
    }

    const help = getCommandHelp(dto.command, platformAssistantCommands);
    if (help) return help;

    const fields = readAssistantFields(dto.command);
    const revokeAll =
      /^(?:please )?revoke (?:all|every) (?:active )?(?:user )?sessions?(?: for (.+))?$/.exec(
        normalizeAssistantCommand(dto.command),
      );
    const explicitlyRevokesAll =
      revokeAll && (!revokeAll[1] || revokeAll[1] === fields.email);
    const action = explicitlyRevokesAll
      ? PlatformAssistantAction.REVOKE_USER_SESSIONS
      : (
          await this.aiService.decide({
            state: {
              command: dto.command,
              context:
                'The command is an administrator request for one supported platform action.',
            },
            questions: platformAssistantQuestions,
          })
        ).answers.action.choice;

    if (
      action === PlatformAssistantAction.SOME_OTHER_ACTION ||
      (action === PlatformAssistantAction.REVOKE_USER_SESSIONS &&
        !explicitlyRevokesAll)
    ) {
      return {
        action: PlatformAssistantAction.SOME_OTHER_ACTION,
        status: 'failed' as const,
        message:
          'This command is unavailable. Use /commands to see supported actions.',
      };
    }

    return dto.mode === 'start' ||
      action === PlatformAssistantAction.BAN_USER_WITH_TIME
      ? this.conversation.start(
          scope,
          platformAssistantCommands,
          action,
          dto.command,
          execute,
        )
      : execute(action, fields);
  }
}
