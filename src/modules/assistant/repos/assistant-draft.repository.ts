import { randomUUID } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import type { Redis } from 'ioredis';
import { CACHE_CLIENT } from '@/infrastructure/cache/cache.constants';
import type {
  AssistantField,
  AssistantFields,
} from '../commands/assistant-command-fields';

const draftTtlSeconds = 15 * 60;

export type AssistantDraft = {
  action: string;
  fields: AssistantFields;
  next: AssistantField | 'confirm';
};

@Injectable()
export class AssistantDraftRepository {
  constructor(@Inject(CACHE_CLIENT) private readonly redis: Redis) {}

  async save(scope: string, draft: AssistantDraft) {
    const id = randomUUID();
    await this.redis.set(
      this.key(scope, id),
      JSON.stringify(draft),
      'EX',
      draftTtlSeconds,
    );
    return id;
  }

  async take(scope: string, id: string): Promise<AssistantDraft | undefined> {
    const saved = await this.redis.getdel(this.key(scope, id));
    return saved ? (JSON.parse(saved) as AssistantDraft) : undefined;
  }

  private key(scope: string, id: string) {
    return `assistant:draft:v2:${scope}:${id}`;
  }
}
