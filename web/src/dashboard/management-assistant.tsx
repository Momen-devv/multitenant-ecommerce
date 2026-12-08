'use client';

import { Mic, SendHorizontal, Square } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { api, ApiError } from '@/lib/api/client';
import type { AssistantResult } from '@/lib/api/contracts';
import type { components } from '@/lib/api/schema';
import { authHref } from '@/lib/auth/navigation';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { useAssistantVoice } from './use-assistant-voice';

export type AssistantScope =
  | 'platform'
  | { storeId: string; storeName: string };
type Request = components['schemas']['AssistantCommandDto'];
type Message =
  | { from: 'user'; text: string }
  | { from: 'assistant'; result: AssistantResult };

const banDurationUnits = {
  minutes: 60,
  hours: 3600,
  days: 86400,
} as const;

function BanDurationPicker({
  disabled,
  onChoose,
}: {
  disabled: boolean;
  onChoose: (seconds: number, label: string) => void;
}) {
  const [amount, setAmount] = useState('7');
  const [unit, setUnit] = useState<keyof typeof banDurationUnits>('days');
  const max = (365 * banDurationUnits.days) / banDurationUnits[unit];

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const count = Number(amount);
    if (disabled || !Number.isInteger(count) || count < 1 || count > max)
      return;
    onChoose(
      count * banDurationUnits[unit],
      `${count} ${count === 1 ? unit.slice(0, -1) : unit}`,
    );
  }

  return (
    <form className="flex flex-wrap items-center gap-2" onSubmit={submit}>
      <Input
        type="number"
        className="w-24"
        aria-label="Ban duration amount"
        value={amount}
        onChange={(event) => setAmount(event.currentTarget.value)}
        required
        min={1}
        max={max}
        step={1}
        disabled={disabled}
      />
      <select
        aria-label="Ban duration unit"
        className="h-9 rounded-md border border-gray-300 bg-white px-2 text-sm"
        value={unit}
        disabled={disabled}
        onChange={(event) => {
          const next = event.currentTarget.value;
          if (next === 'minutes' || next === 'hours' || next === 'days') {
            setUnit(next);
          }
        }}
      >
        <option value="minutes">Minutes</option>
        <option value="hours">Hours</option>
        <option value="days">Days</option>
      </select>
      <Button type="submit" size="sm" disabled={disabled}>
        Set duration
      </Button>
    </form>
  );
}

export function ManagementAssistant({
  scope,
  active = true,
}: {
  scope: AssistantScope;
  active?: boolean;
}) {
  const submitting = useRef(false);
  const commandInput = useRef<HTMLInputElement>(null);
  const feed = useRef<HTMLDivElement>(null);
  const [draft, setDraft] = useState('');
  const [pending, setPending] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [followUp, setFollowUp] = useState<AssistantResult>();
  const [error, setError] = useState('');
  const voice = useAssistantVoice(active, (text) => {
    setDraft(text);
    commandInput.current?.focus();
  });

  useEffect(() => {
    if (active && feed.current)
      feed.current.scrollTop = feed.current.scrollHeight;
  }, [active, messages, pending]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (voice.busy) return;
    const command = draft.trim();
    if (!command || [...command].length > 100) {
      setError('Enter a command between 1 and 100 characters.');
      return;
    }
    void send(command);
  }

  function send(command: string) {
    const { status, draftId } = followUp ?? {};
    if (status === 'needs_confirmation') return;
    return run({ command, mode: draftId ? 'answer' : 'start', draftId });
  }

  async function run(body: Request, preserveDraft = false) {
    if (submitting.current) return;
    submitting.current = true;
    setPending(true);
    setError('');
    if (!preserveDraft) setDraft('');
    const text =
      body.mode === 'confirm'
        ? 'Confirm'
        : body.mode === 'cancel'
          ? 'Cancel'
          : body.command;
    setMessages((previous) => [...previous, { from: 'user', text }]);

    try {
      const response =
        scope === 'platform'
          ? await api.request('/api/v1/platform/assistant/commands', 'post', {
              body,
            })
          : await api.request('/api/v1/stores/me/assistant/commands', 'post', {
              body: {
                ...body,
                timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
              },
              headers: { 'x-expected-store-id': scope.storeId },
            });
      const result = response.body.data;
      setMessages((previous) => [...previous, { from: 'assistant', result }]);
      setFollowUp(result.draftId ? result : undefined);
    } catch (failure) {
      if (failure instanceof ApiError && failure.kind === 'unauthenticated') {
        const path =
          scope === 'platform' ? '/admin/assistant' : '/manage/assistant';
        window.location.replace(authHref('/sign-in', path));
        return;
      }
      if (
        body.mode === 'confirm' ||
        (failure instanceof ApiError && [403, 409].includes(failure.status))
      ) {
        setFollowUp(undefined);
      }
      if ((body.mode === 'start' || body.mode === 'answer') && !preserveDraft)
        setDraft(body.command);
      setError(
        failure instanceof ApiError
          ? failure.messages.join(' ') || failure.message
          : 'Could not get an assistant result. Try again.',
      );
    } finally {
      submitting.current = false;
      setPending(false);
    }
  }

  function chooseExample(example: string) {
    if (submitting.current || followUp) return;
    setError('');
    setDraft(example);
    const input = commandInput.current;
    input?.focus();
    const field = /\[[^\]]+\]/.exec(example);
    if (field && input) {
      requestAnimationFrame(() =>
        input.setSelectionRange(field.index, field.index + field[0].length),
      );
    }
  }

  function cancel() {
    void run({ command: 'cancel', mode: 'cancel', draftId: followUp?.draftId });
  }

  const confirming = followUp?.status === 'needs_confirmation';
  const pickingDuration = followUp?.field === 'duration';

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div
        ref={feed}
        role="log"
        aria-label="Assistant conversation"
        className="min-h-32 flex-1 space-y-4 overflow-y-auto px-4 py-4 text-sm"
      >
        {messages.length === 0 && (
          <p className="max-w-[90%] rounded-2xl rounded-bl-sm bg-gray-100 px-3 py-2 leading-relaxed text-gray-700">
            {scope === 'platform'
              ? 'Ask about user sessions or manage user access and Store status.'
              : 'Manage your Store team, see today’s orders, or check for low stock.'}
          </p>
        )}
        {messages.map((message, index) =>
          message.from === 'user' ? (
            <p
              key={index}
              className="ml-auto w-fit max-w-[92%] rounded-2xl rounded-br-sm bg-brand-600 px-3 py-2 break-words text-white"
            >
              {message.text}
            </p>
          ) : (
            <div
              key={index}
              className="rounded-2xl rounded-bl-sm bg-gray-100 p-3 text-gray-800"
            >
              {message.result.commands && (
                <p className="mb-1 font-semibold">Available commands</p>
              )}
              {message.result.status === 'needs_confirmation' && (
                <p className="mb-1 font-semibold">Review action</p>
              )}
              {message.result.status === 'failed' && (
                <p className="mb-1 font-semibold text-red-700">
                  Command could not run
                </p>
              )}
              <p className="break-words">{message.result.message}</p>
              {message.result.commands && (
                <ul className="mt-2 space-y-1.5">
                  {message.result.commands.map(({ action, label, example }) => (
                    <li key={action}>
                      <Button
                        type="button"
                        variant="outline"
                        disabled={pending || voice.busy || !!followUp}
                        className="h-auto w-full flex-col items-start gap-0.5 bg-white py-2 text-left whitespace-normal"
                        onClick={() => chooseExample(example)}
                      >
                        <span>{label}</span>
                        <span className="text-xs font-normal text-gray-600">
                          {example}
                        </span>
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
              {message.result.links?.length ? (
                <ul className="mt-2 space-y-2">
                  {message.result.links.map(({ href, label }, index) => (
                    <li key={index}>
                      <Link
                        href={href}
                        prefetch={false}
                        className="break-words text-brand-700 underline"
                      >
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}
              {message.result.sessions &&
                (message.result.sessions.length ? (
                  <ul className="mt-2 space-y-1">
                    {message.result.sessions.map(({ id, expiresAt }) => (
                      <li key={id} className="break-all">
                        {id} · Expires {new Date(expiresAt).toLocaleString()}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2">No active sessions found.</p>
                ))}
            </div>
          ),
        )}
        {pending && <p className="text-gray-500">Working…</p>}
      </div>

      <div className="space-y-2 border-t border-gray-200 px-4 py-3">
        {error && (
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
        )}
        {followUp && (
          <div className="flex flex-wrap gap-2">
            {followUp.options?.map(({ label, value }) => (
              <Button
                key={value}
                type="button"
                size="sm"
                variant="outline"
                disabled={pending || voice.busy}
                onClick={() => void send(value)}
              >
                {label}
              </Button>
            ))}
            {confirming && (
              <Button
                type="button"
                size="sm"
                disabled={pending}
                onClick={() =>
                  void run({
                    command: 'confirm',
                    mode: 'confirm',
                    draftId: followUp.draftId,
                  })
                }
              >
                Confirm action
              </Button>
            )}
            <Button
              type="button"
              size="sm"
              variant="ghost"
              disabled={pending || voice.busy}
              onClick={cancel}
            >
              Cancel
            </Button>
          </div>
        )}
        {pickingDuration && (
          <BanDurationPicker
            key={followUp.draftId}
            disabled={pending}
            onChoose={(banDurationSeconds, command) =>
              void run(
                {
                  mode: 'answer',
                  draftId: followUp.draftId,
                  command,
                  banDurationSeconds,
                },
                true,
              )
            }
          />
        )}
        {!confirming && !pickingDuration && (
          <form
            className="flex items-center gap-2"
            onSubmit={submit}
            method="post"
          >
            <Input
              ref={commandInput}
              name="command"
              aria-label={followUp?.field ?? 'Command'}
              value={draft}
              onChange={(event) => setDraft(event.currentTarget.value)}
              required
              maxLength={100}
              readOnly={pending}
              inputMode={followUp?.field === 'email' ? 'email' : 'text'}
              placeholder={
                followUp?.field
                  ? `Enter ${followUp.field}`
                  : 'Ask or enter a command'
              }
            />
            {voice.supported && (
              <Button
                type="button"
                size="icon"
                variant="outline"
                disabled={pending || voice.status === 'processing'}
                aria-label={
                  voice.status === 'starting'
                    ? 'Cancel microphone'
                    : voice.busy
                      ? 'Stop listening'
                      : 'Use microphone'
                }
                onClick={voice.toggle}
              >
                {voice.busy ? <Square aria-hidden /> : <Mic aria-hidden />}
              </Button>
            )}
            <Button
              type="submit"
              size="icon"
              disabled={pending || voice.busy || !draft.trim()}
              aria-label="Send message"
            >
              <SendHorizontal aria-hidden />
            </Button>
          </form>
        )}
        {voice.busy && (
          <p role="status" className="text-xs text-gray-600">
            {voice.status === 'starting'
              ? 'Starting microphone…'
              : voice.status === 'listening'
                ? 'Listening…'
                : 'Transcribing…'}
          </p>
        )}
        {voice.error && !confirming && (
          <p role="status" className="text-xs text-gray-600">
            {voice.error}
          </p>
        )}
        {!followUp && (
          <Button
            type="button"
            size="xs"
            variant="link"
            disabled={pending || voice.busy}
            onClick={() =>
              void run({ command: '/commands', mode: 'start' }, true)
            }
          >
            Show commands
          </Button>
        )}
      </div>
    </div>
  );
}
