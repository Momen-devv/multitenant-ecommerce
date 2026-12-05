'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { SettingsCard } from '@/dashboard/settings-card';
import { Button, buttonVariants } from '@/dashboard/ui/button';
import { api } from '@/lib/api/client';
import type {
  NotificationPreference,
  NotificationPreferenceUpdate,
} from '@/lib/api/contracts';
import { useNotificationFeed } from './feed';

const endpoint = '/api/v1/notifications/preferences';
const pathname = '/account/notifications/preferences';
const inbox = '/account/notifications';

const eventLabels: Record<NotificationPreference['eventType'], string> = {
  'order.placed': 'Order placed',
  'order.shipped': 'Order shipped',
  'order.delivered': 'Order delivered',
  'order.cancelled': 'Order cancelled',
  'order.refunded': 'Order refunded',
  'invitation.created': 'Store invitation received',
  'invitation.reminder': 'Invitation reminder',
  'invitation.accepted': 'Invitation accepted',
  'invitation.rejected': 'Invitation declined',
  'invitation.expired': 'Invitation expired',
  'invitation.cancelled': 'Invitation cancelled',
  'order.intervention_required': 'Order requires intervention',
  'notification.delivery_failed': 'Notification delivery failed',
  'user.registered': 'Account registered',
  'store.created': 'Store created',
  'subscription.activated': 'Subscription activated',
};

const audienceLabels: Record<NotificationPreference['audience'], string> = {
  user: 'Account holder',
  customer: 'Customer',
  staff: 'Store staff',
  storeOwner: 'Store owner',
  invitee: 'Invitee',
  inviter: 'Inviter',
  admin: 'Platform admin',
};

type Choice = 'inherit' | 'true' | 'false';

function preferenceKey(item: NotificationPreference) {
  return `${item.eventType}:${item.audience}`;
}

function savedChoice(item: NotificationPreference, storeId?: string): Choice {
  const override = storeId ? item.storeOverride : item.globalOverride;
  if (override === null) return 'inherit';
  return override ? 'true' : 'false';
}

export function NotificationPreferences({
  storeId,
  activeStore,
}: {
  storeId?: string;
  activeStore?: { id: string; name: string };
}) {
  const { session, error } = useNotificationFeed();

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">
          Notification email preferences
        </h1>
        <Link href={inbox} className={buttonVariants({ variant: 'outline' })}>
          Back to inbox
        </Link>
      </div>
      <nav
        aria-label="Preference scope"
        className="mt-5 flex flex-wrap gap-3 text-sm"
      >
        <Link
          href={pathname}
          aria-current={!storeId ? 'page' : undefined}
          className="text-brand-600 hover:underline aria-[current=page]:font-semibold"
        >
          All stores and account events
        </Link>
        {activeStore && (
          <Link
            href={{ pathname, query: { storeId: activeStore.id } }}
            aria-current={storeId === activeStore.id ? 'page' : undefined}
            className="text-brand-600 hover:underline aria-[current=page]:font-semibold"
          >
            {activeStore.name}
          </Link>
        )}
        {storeId && storeId !== activeStore?.id && (
          <span aria-current="page" className="font-semibold">
            Selected store
          </span>
        )}
      </nav>
      {session === 'verified' ? (
        <PreferenceForm key={storeId ?? 'global'} storeId={storeId} />
      ) : (
        <p role="status" className="mt-5 text-sm text-gray-600">
          {error ||
            (session === 'changed'
              ? 'Your session changed.'
              : 'Loading email preferences…')}
        </p>
      )}
    </>
  );
}

async function loadPreferences(signal: AbortSignal, storeId?: string) {
  const { body } = await api.request(endpoint, 'get', {
    query: { storeId },
    signal,
  });
  return body.data.items;
}

function PreferenceForm({ storeId }: { storeId?: string }) {
  const { authorize } = useNotificationFeed();
  const [items, setItems] = useState<NotificationPreference[]>();
  const [choices, setChoices] = useState<Record<string, Choice>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [retry, setRetry] = useState(0);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    void loadPreferences(signal, storeId)
      .then((rows) => {
        if (!signal.aborted) setItems(rows);
      })
      .catch((error: unknown) => {
        if (!signal.aborted)
          setError(
            error instanceof Error
              ? error.message
              : 'Could not load preferences.',
          );
      })
      .finally(() => {
        if (!signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [storeId, retry]);

  const updates = (items ?? []).flatMap<NotificationPreferenceUpdate>(
    (item) => {
      const choice = choices[preferenceKey(item)];
      if (item.mandatory || !choice || choice === savedChoice(item, storeId))
        return [];
      return [
        {
          eventType: item.eventType,
          audience: item.audience,
          emailEnabled: choice === 'inherit' ? null : choice === 'true',
        },
      ];
    },
  );

  async function save() {
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const signal = await authorize();
      await api.request(endpoint, 'patch', {
        body: { storeId, updates },
        signal,
      });
      setItems(await loadPreferences(signal, storeId));
      setChoices({});
      setMessage('Email preferences saved.');
    } catch (error) {
      setError(
        error instanceof Error ? error.message : 'Could not save preferences.',
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <SettingsCard labelledBy="notification-email-options" className="mt-5">
      <h2 id="notification-email-options" className="text-lg font-semibold">
        {storeId ? 'Store email settings' : 'Default email settings'}
      </h2>
      {error && (
        <p role="alert" className="mt-3 text-sm text-red-700">
          {error}
        </p>
      )}
      {loading ? (
        <p role="status" className="mt-3 text-sm text-gray-600">
          Loading email preferences…
        </p>
      ) : !items ? (
        <Button
          variant="outline"
          className="mt-3"
          onClick={() => {
            setError('');
            setLoading(true);
            setRetry(retry + 1);
          }}
        >
          Retry
        </Button>
      ) : (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (updates.length) void save();
          }}
        >
          <fieldset disabled={saving} className="mt-3 divide-y divide-gray-100">
            <legend className="sr-only">Email delivery by event</legend>
            {items.map((item) => {
              const key = preferenceKey(item);
              const inherited = storeId
                ? (item.globalOverride ?? item.defaultEmailEnabled)
                : item.defaultEmailEnabled;
              return (
                <div
                  key={key}
                  className="grid gap-2 py-3 sm:grid-cols-[1fr_auto] sm:items-center"
                >
                  <label
                    htmlFor={item.mandatory ? undefined : key}
                    className="text-sm font-medium text-gray-800"
                  >
                    {eventLabels[item.eventType]}
                    <span className="mt-0.5 block text-xs font-normal text-gray-600">
                      {audienceLabels[item.audience]}
                    </span>
                  </label>
                  {item.mandatory ? (
                    <span className="text-sm text-gray-600">Required · On</span>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        id={key}
                        className="min-h-10 rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-800"
                        value={choices[key] ?? savedChoice(item, storeId)}
                        onChange={(event) => {
                          const value = event.target.value as Choice;
                          setChoices((previous) => ({
                            ...previous,
                            [key]: value,
                          }));
                          setMessage('');
                        }}
                      >
                        <option value="inherit">
                          {storeId ? 'Use account setting' : 'Use default'} (
                          {inherited ? 'On' : 'Off'})
                        </option>
                        <option value="true">On</option>
                        <option value="false">Off</option>
                      </select>
                      <span className="text-xs text-gray-600">
                        Saved: {item.emailEnabled ? 'On' : 'Off'}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </fieldset>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button type="submit" disabled={saving || !updates.length}>
              {saving ? 'Saving…' : 'Save preferences'}
            </Button>
            {message && (
              <p role="status" className="text-sm text-gray-600">
                {message}
              </p>
            )}
          </div>
        </form>
      )}
    </SettingsCard>
  );
}
