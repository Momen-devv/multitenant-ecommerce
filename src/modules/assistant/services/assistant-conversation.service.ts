import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { StoreAssistantAction } from '@/common/enums';
import {
  formatCommandPreview,
  type AssistantCatalog,
} from '../commands/assistant-command-catalog';
import {
  readAssistantAnswer,
  readAssistantFields,
  type AssistantField,
  type AssistantFields,
} from '../commands/assistant-command-fields';
import type { AssistantCommandDto } from '../dto';
import { inviteWithoutRole } from '../questions/store-assistant.questions';
import { AssistantDraftRepository } from '../repos/assistant-draft.repository';

const questions = {
  email: 'What email address should I use?',
  'store slug': 'What is the Store slug? For example, north-market.',
  duration: 'Choose how long the ban should last.',
  role: 'Which Store Staff Role should the invitation use?',
};

type Execute<T> = (action: string, fields: AssistantFields) => Promise<T>;

const roles = [
  { label: 'Manager', value: 'manager' },
  { label: 'Support', value: 'support' },
];

@Injectable()
export class AssistantConversationService {
  constructor(private readonly drafts: AssistantDraftRepository) {}

  start<T>(
    scope: string,
    catalog: AssistantCatalog,
    action: string,
    text: string,
    execute: Execute<T>,
  ) {
    return this.advance(
      scope,
      catalog,
      action,
      readAssistantFields(text),
      execute,
    );
  }

  async resume<T>(
    scope: string,
    catalog: AssistantCatalog,
    dto: AssistantCommandDto,
    execute: Execute<T>,
  ) {
    if (!dto.draftId) {
      throw new BadRequestException('A pending command is required.');
    }
    const draft = await this.drafts.take(scope, dto.draftId);
    if (dto.mode === 'cancel') {
      return { action: 'cancelled', message: 'Pending command cancelled.' };
    }
    if (!draft) {
      throw new ConflictException(
        'This command expired or was already used. Start a new command to continue.',
      );
    }

    const { action, fields, next } = draft;
    if (dto.mode === 'confirm' && next === 'confirm') {
      this.requireCommand(catalog, action);
      return execute(action, fields);
    }
    if (dto.mode !== 'answer' || next === 'confirm') {
      throw new BadRequestException(
        'The reply does not match the pending command.',
      );
    }

    const answer = readAssistantAnswer(next, dto);
    if (!answer) {
      return this.ask(
        scope,
        action,
        fields,
        next,
        `Please enter a valid ${next}. ${questions[next]}`,
      );
    }

    return this.advance(
      scope,
      catalog,
      action,
      { ...fields, ...answer },
      execute,
    );
  }

  private async advance<T>(
    scope: string,
    catalog: AssistantCatalog,
    action: string,
    fields: AssistantFields,
    execute: Execute<T>,
  ) {
    if (action === inviteWithoutRole) {
      if (!fields.role) return this.ask(scope, action, fields, 'role');
      action =
        fields.role === 'manager'
          ? StoreAssistantAction.INVITE_STORE_MANAGER
          : StoreAssistantAction.INVITE_STORE_SUPPORT;
    }

    const command = this.requireCommand(catalog, action);
    const missing = command.requiredFields?.find((field) => !fields[field]);
    if (missing) return this.ask(scope, action, fields, missing);
    if (command.readOnly) return execute(action, fields);

    return {
      action,
      status: 'needs_confirmation' as const,
      message: formatCommandPreview(command, fields),
      draftId: await this.drafts.save(scope, {
        action,
        fields,
        next: 'confirm',
      }),
    };
  }

  private async ask(
    scope: string,
    action: string,
    fields: AssistantFields,
    field: AssistantField,
    message = questions[field],
  ) {
    return {
      action,
      status: 'needs_input' as const,
      message,
      draftId: await this.drafts.save(scope, { action, fields, next: field }),
      field,
      options: field === 'role' ? roles : undefined,
    };
  }

  private requireCommand(catalog: AssistantCatalog, action: string) {
    if (!Object.hasOwn(catalog, action)) {
      throw new BadRequestException('This command is unavailable.');
    }
    return catalog[action];
  }
}
