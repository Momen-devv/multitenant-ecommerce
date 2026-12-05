import { PlatformAssistantAction, StoreAssistantAction } from '@/common/enums';
import {
  platformAssistantCommands,
  storeAssistantCommands,
} from '../commands/assistant-command-catalog';
import type { AssistantFields } from '../commands/assistant-command-fields';
import { inviteWithoutRole } from '../questions/store-assistant.questions';
import { AssistantDraftRepository } from '../repos/assistant-draft.repository';
import { AssistantConversationService } from './assistant-conversation.service';
import { PlatformAssistantActionsService } from './platform-assistant-actions.service';
import { PlatformAssistantService } from './platform-assistant.service';

jest.mock('@/modules/users/services/platform-users.service', () => ({
  PlatformUsersService: class {},
}));
jest.mock('@/modules/stores/services/platform-stores.service', () => ({
  PlatformStoresService: class {},
}));

describe('AssistantConversationService', () => {
  let service: AssistantConversationService;
  const drafts = new Map<string, string>();
  const execute = jest.fn((action: string, fields: AssistantFields) =>
    Promise.resolve({ action, fields }),
  );

  beforeEach(() => {
    jest.clearAllMocks();
    drafts.clear();
    service = new AssistantConversationService(
      new AssistantDraftRepository({
        set: (key: string, value: string) =>
          Promise.resolve(drafts.set(key, value)),
        getdel: (key: string) => {
          const value = drafts.get(key);
          drafts.delete(key);
          return Promise.resolve(value ?? null);
        },
      } as never),
    );
  });

  it('confirms a draft saved before the repository was extracted', async () => {
    const scope = 'platform:session';
    const draftId = 'e27a77e1-fbcc-4aba-a4fb-236292ef023d';
    const key = `assistant:draft:v2:${scope}:${draftId}`;
    const action = PlatformAssistantAction.SUSPEND_STORE;
    const fields = { 'store slug': 'north-market' };
    drafts.set(key, JSON.stringify({ action, fields, next: 'confirm' }));

    await expect(
      service.resume(
        scope,
        platformAssistantCommands,
        { command: 'confirm', mode: 'confirm', draftId },
        execute,
      ),
    ).resolves.toEqual({ action, fields });
    expect(drafts.has(key)).toBe(false);
  });

  it('asks for both invitation details and executes the confirmed draft only once', async () => {
    const scope = 'store:session:store-a';
    const role = await service.start(
      scope,
      storeAssistantCommands,
      inviteWithoutRole,
      'Invite someone',
      execute,
    );
    expect(role).toMatchObject({ status: 'needs_input', field: 'role' });
    expect('draftId' in role).toBe(true);
    if (!('draftId' in role)) throw new Error('Expected a role draft');

    const email = await service.resume(
      scope,
      storeAssistantCommands,
      { command: 'manager', mode: 'answer', draftId: role.draftId },
      execute,
    );
    expect(email).toMatchObject({ status: 'needs_input', field: 'email' });
    if (!('draftId' in email)) throw new Error('Expected an email draft');

    const preview = await service.resume(
      scope,
      storeAssistantCommands,
      { command: 'sara@example.com', mode: 'answer', draftId: email.draftId },
      execute,
    );
    expect(preview).toMatchObject({
      status: 'needs_confirmation',
      message: 'Invite sara@example.com as a manager',
    });
    expect(execute).not.toHaveBeenCalled();
    if (!('draftId' in preview))
      throw new Error('Expected a confirmation draft');

    const confirm = {
      command: 'confirm',
      mode: 'confirm',
      draftId: preview.draftId,
    } as const;
    await expect(
      service.resume(
        'store:session:store-b',
        storeAssistantCommands,
        confirm,
        execute,
      ),
    ).rejects.toThrow('expired');
    const attempts = await Promise.allSettled([
      service.resume(scope, storeAssistantCommands, confirm, execute),
      service.resume(scope, storeAssistantCommands, confirm, execute),
    ]);
    expect(attempts.map(({ status }) => status).sort()).toEqual([
      'fulfilled',
      'rejected',
    ]);
    expect(execute).toHaveBeenCalledTimes(1);
    expect(execute).toHaveBeenCalledWith(
      StoreAssistantAction.INVITE_STORE_MANAGER,
      { email: 'sara@example.com', role: 'manager' },
    );
  });

  it('lets a user revise invalid replies and cancel without executing a mutation', async () => {
    const scope = 'platform:session';
    const email = await service.start(
      scope,
      platformAssistantCommands,
      PlatformAssistantAction.BAN_USER_WITH_TIME,
      'Temporarily ban a user',
      execute,
    );
    if (!('draftId' in email)) throw new Error('Expected an email draft');
    const invalid = await service.resume(
      scope,
      platformAssistantCommands,
      { command: 'sara', mode: 'answer', draftId: email.draftId },
      execute,
    );
    expect(invalid).toMatchObject({ status: 'needs_input', field: 'email' });
    if (!('draftId' in invalid))
      throw new Error('Expected another email draft');
    await expect(
      service.resume(
        scope,
        platformAssistantCommands,
        { command: 'cancel', mode: 'cancel', draftId: invalid.draftId },
        execute,
      ),
    ).resolves.toMatchObject({ action: 'cancelled' });
    await expect(
      service.resume(
        scope,
        platformAssistantCommands,
        {
          command: 'sara@example.com',
          mode: 'answer',
          draftId: invalid.draftId,
        },
        execute,
      ),
    ).rejects.toThrow('expired');
    expect(execute).not.toHaveBeenCalled();
  });

  it('executes a complete read-only command immediately', async () => {
    await service.start(
      'platform:session',
      platformAssistantCommands,
      PlatformAssistantAction.LIST_USER_SESSIONS,
      'List sessions for sara@example.com',
      execute,
    );
    expect(execute).toHaveBeenCalledWith(
      PlatformAssistantAction.LIST_USER_SESSIONS,
      { email: 'sara@example.com' },
    );
  });

  it('asks for a Store slug and passes the confirmed slug to the action', async () => {
    const scope = 'platform:session';
    const action = PlatformAssistantAction.SUSPEND_STORE;
    const reply = await service.start(
      scope,
      platformAssistantCommands,
      action,
      'Suspend a Store',
      execute,
    );
    expect(reply).toMatchObject({ field: 'store slug' });
    if (!('draftId' in reply)) throw new Error('Expected a Store slug draft');
    const review = await service.resume(
      scope,
      platformAssistantCommands,
      {
        command: 'North-Market',
        mode: 'answer',
        draftId: reply.draftId,
      },
      execute,
    );
    expect(review).toMatchObject({
      status: 'needs_confirmation',
      message: 'Suspend Store north-market',
    });
    if (!('draftId' in review))
      throw new Error('Expected a confirmation draft');
    await service.resume(
      scope,
      platformAssistantCommands,
      {
        command: 'confirm',
        mode: 'confirm',
        draftId: review.draftId,
      },
      execute,
    );
    expect(execute).toHaveBeenCalledWith(action, {
      'store slug': 'north-market',
    });
  });

  it('uses the structured ban duration stored in the draft', async () => {
    const scope = 'platform:session';
    const action = PlatformAssistantAction.BAN_USER_WITH_TIME;
    const reply = await service.start(
      scope,
      platformAssistantCommands,
      action,
      'Ban sara@example.com for two days',
      execute,
    );
    expect(reply).toMatchObject({ field: 'duration' });
    if (!('draftId' in reply)) throw new Error('Expected a duration draft');
    const invalid = await service.resume(
      scope,
      platformAssistantCommands,
      {
        command: '48 hours',
        mode: 'answer',
        draftId: reply.draftId,
      },
      execute,
    );
    expect(invalid).toMatchObject({ field: 'duration' });
    if (!('draftId' in invalid))
      throw new Error('Expected another duration draft');
    const review = await service.resume(
      scope,
      platformAssistantCommands,
      {
        command: '48 hours',
        banDurationSeconds: 7200,
        mode: 'answer',
        draftId: invalid.draftId,
      },
      execute,
    );
    expect(review).toMatchObject({
      status: 'needs_confirmation',
      message: 'Temporarily ban sara@example.com for 2 hours',
    });
    expect(execute).not.toHaveBeenCalled();
    if (!('draftId' in review))
      throw new Error('Expected a confirmation draft');
    await service.resume(
      scope,
      platformAssistantCommands,
      {
        command: 'confirm',
        mode: 'confirm',
        draftId: review.draftId,
      },
      execute,
    );
    expect(execute).toHaveBeenCalledWith(action, {
      email: 'sara@example.com',
      duration: 7200,
    });
  });

  it('resolves a Store slug internally before performing the lifecycle action', async () => {
    const stores = {
      findBySlug: jest.fn().mockResolvedValue({ id: 'internal-id' }),
    };
    const platformStores = { reactivateStore: jest.fn() };
    const actions = new PlatformAssistantActionsService(
      {} as never,
      {} as never,
      platformStores as never,
      stores as never,
    );
    const decide = jest.fn().mockResolvedValue({
      answers: { action: { choice: PlatformAssistantAction.REACTIVATE_STORE } },
    });
    const platform = new PlatformAssistantService(
      { decide } as never,
      actions,
      service,
    );
    const review = await platform.executeCommand(
      { command: 'Activate Store North-Market', mode: 'start' },
      {},
      'actor',
      'session',
    );
    expect(review).toMatchObject({ message: 'Reactivate Store north-market' });
    expect(platformStores.reactivateStore).not.toHaveBeenCalled();
    if (!('draftId' in review))
      throw new Error('Expected a confirmation draft');
    const result = await platform.executeCommand(
      { command: 'confirm', mode: 'confirm', draftId: review.draftId },
      {},
      'actor',
      'session',
    );
    expect(result).toMatchObject({
      status: 'completed',
      storeSlug: 'north-market',
    });
    expect(stores.findBySlug).toHaveBeenCalledWith('north-market');
    expect(platformStores.reactivateStore).toHaveBeenCalledWith(
      'internal-id',
      'actor',
      expect.any(String),
    );
  });

  it('rejects a single-session request even if classification selects all sessions', async () => {
    const decide = jest.fn().mockResolvedValue({
      answers: {
        action: { choice: PlatformAssistantAction.REVOKE_USER_SESSIONS },
      },
    });
    const executeAction = jest.fn();
    const platform = new PlatformAssistantService(
      { decide } as never,
      { executeAction } as never,
      service,
    );
    await expect(
      platform.executeCommand(
        { command: 'Revoke one session for sara@example.com', mode: 'start' },
        {},
        'actor',
        'session',
      ),
    ).resolves.toMatchObject({ status: 'failed' });
    expect(executeAction).not.toHaveBeenCalled();
  });
});
