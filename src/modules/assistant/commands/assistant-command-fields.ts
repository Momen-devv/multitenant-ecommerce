import {
  MAX_BAN_DURATION_SECONDS,
  MIN_BAN_DURATION_SECONDS,
} from '@/common/constants/ban-duration.constants';
import { EMAIL_PATTERN } from '@/common/utils';
import type { AssistantCommandDto } from '../dto';

export type AssistantFields = {
  email?: string;
  'store slug'?: string;
  role?: string;
  duration?: number;
};

export type AssistantField = keyof AssistantFields;

export function normalizeAssistantCommand(command: string) {
  return command
    .trim()
    .toLowerCase()
    .replaceAll('’', "'")
    .replace(/[?.!]$/, '');
}

function readAssistantEmail(text: string): string | undefined {
  const emails = new Set(
    [
      ...text.toLowerCase().matchAll(new RegExp(EMAIL_PATTERN.source, 'gi')),
    ].map(([email]) => email),
  );
  if (emails.size === 1) return [...emails][0];
}

function readStoreSlug(text: string): string | undefined {
  const slug = text.trim().toLowerCase();
  if (/^[a-z0-9-]{1,50}$/.test(slug)) return slug;
}

export function readAssistantAnswer(
  field: AssistantField,
  { command, banDurationSeconds }: AssistantCommandDto,
): AssistantFields | undefined {
  switch (field) {
    case 'role': {
      const role =
        /^(?:a |the )?(manager|support)(?: role| member)?[.!]?$/.exec(
          command.trim().toLowerCase(),
        )?.[1];
      return role ? { role } : undefined;
    }
    case 'email': {
      const email = readAssistantEmail(command);
      return email ? { email } : undefined;
    }
    case 'store slug': {
      const slug = readStoreSlug(command);
      return slug ? { 'store slug': slug } : undefined;
    }
    case 'duration': {
      if (
        banDurationSeconds !== undefined &&
        Number.isInteger(banDurationSeconds) &&
        banDurationSeconds >= MIN_BAN_DURATION_SECONDS &&
        banDurationSeconds <= MAX_BAN_DURATION_SECONDS
      ) {
        return { duration: banDurationSeconds };
      }
    }
  }
}

export function readAssistantFields(command: string): AssistantFields {
  const slug =
    /^(?:please )?(?:suspend|reactivate|activate) (?:the )?store (?:with slug )?([a-z0-9-]+)$/.exec(
      normalizeAssistantCommand(command),
    )?.[1];
  return {
    email: readAssistantEmail(command),
    'store slug': slug && readStoreSlug(slug),
  };
}
