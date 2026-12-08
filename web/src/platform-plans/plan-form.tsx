'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useTransition, type FormEvent } from 'react';
import { SettingsCard } from '@/dashboard/settings-card';
import { Button, buttonVariants } from '@/dashboard/ui/button';
import { Input } from '@/dashboard/ui/input';
import { ApiError, api } from '@/lib/api/client';
import type { PlatformPlan } from '@/lib/api/contracts';
import { PriceAmount } from './price-fields';

function parseRecord<T>(
  text: string,
  isValue: (value: unknown) => value is T,
): Record<string, T> | undefined {
  try {
    const value: unknown = JSON.parse(text);
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      const entries: [string, unknown][] = Object.entries(value);
      if (entries.every((entry): entry is [string, T] => isValue(entry[1]))) {
        return Object.fromEntries(entries);
      }
    }
  } catch {
    return undefined;
  }
}

export function PlanForm({ plan }: { plan?: PlatformPlan }) {
  const router = useRouter();
  const [busy, startTransition] = useTransition();
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setError('');
    setFeedback('');

    const form = new FormData(event.currentTarget);
    const name = String(form.get('name') ?? '').trim();
    const code = String(form.get('code') ?? '')
      .trim()
      .toLowerCase();
    const description = String(form.get('description') ?? '').trim();
    if ([...name].length < 2 || [...description].length === 1) {
      setError(
        'Enter a name of at least two characters. Enter at least two characters for the description or leave it blank.',
      );
      return;
    }
    const features = parseRecord(
      String(form.get('features')),
      (value): value is boolean => typeof value === 'boolean',
    );
    if (!features) {
      setError(
        'Enter feature flags as a JSON object with true or false values.',
      );
      return;
    }
    const limits = parseRecord(
      String(form.get('limits')),
      (value): value is number =>
        typeof value === 'number' && Number.isInteger(value) && value >= 0,
    );
    if (!limits) {
      setError(
        'Enter usage limits as a JSON object with nonnegative whole numbers.',
      );
      return;
    }
    const prices = (['month', 'year'] as const).flatMap((interval) => {
      const amount = form.get(interval);
      return amount
        ? [{ amount: Number(amount), currency: 'usd' as const, interval }]
        : [];
    });
    if (!plan && prices.length === 0) {
      setError('Enter at least one recurring price.');
      return;
    }

    startTransition(async () => {
      try {
        if (plan) {
          const updates = {
            ...(name !== plan.name && { name }),
            ...(description !== (plan.description ?? '') && {
              description: description || null,
            }),
            ...(JSON.stringify(features) !== JSON.stringify(plan.features) && {
              features,
            }),
            ...(JSON.stringify(limits) !== JSON.stringify(plan.limits) && {
              limits,
            }),
          };
          if (Object.keys(updates).length === 0) {
            setFeedback('No changes to save.');
            return;
          }
          await api.request('/api/v1/platform/plans/{id}', 'patch', {
            params: { id: plan.id },
            body: updates,
          });
          setFeedback('Plan details saved.');
          router.refresh();
        } else {
          const { body } = await api.request('/api/v1/platform/plans', 'post', {
            body: {
              code,
              name,
              description: description || undefined,
              features,
              limits,
              prices,
            },
          });
          router.replace(`/admin/plans/${body.data.id}`);
        }
      } catch (failure) {
        setError(
          failure instanceof ApiError
            ? failure.message
            : 'Could not save the plan. Try again.',
        );
      }
    });
  }

  return (
    <SettingsCard labelledBy="plan-form-title">
      <h2 id="plan-form-title" className="text-lg font-semibold">
        {plan ? 'Plan details' : 'Plan configuration'}
      </h2>
      <form method="post" className="mt-4" onSubmit={submit}>
        <fieldset disabled={busy} className="grid gap-4">
          <label className="grid gap-1.5 text-sm font-medium">
            Name
            <Input
              name="name"
              required
              minLength={2}
              maxLength={100}
              defaultValue={plan?.name}
            />
          </label>
          {!plan && (
            <label className="grid gap-1.5 text-sm font-medium">
              Code
              <Input
                name="code"
                required
                pattern="[a-z0-9\-]{2,64}"
                aria-describedby="plan-code-help"
              />
              <span id="plan-code-help" className="font-normal text-gray-600">
                Use 2 to 64 lowercase letters, numbers, or hyphens.
              </span>
            </label>
          )}
          <label className="grid gap-1.5 text-sm font-medium">
            Description
            <textarea
              name="description"
              minLength={2}
              maxLength={500}
              rows={3}
              defaultValue={plan?.description ?? ''}
              className="rounded-lg border border-gray-300 px-3 py-2 font-normal"
            />
          </label>
          <div className="grid gap-4 md:grid-cols-2">
            {(
              [
                [
                  'features',
                  'Feature flags',
                  '{"customDomain": true, "analytics": false}',
                ],
                [
                  'limits',
                  'Usage limits',
                  '{"products": 1000, "categories": 100}',
                ],
              ] as const
            ).map(([field, label, example]) => (
              <label key={field} className="grid gap-1.5 text-sm font-medium">
                {label} (JSON)
                <textarea
                  name={field}
                  required
                  rows={5}
                  spellCheck={false}
                  defaultValue={JSON.stringify(plan?.[field] ?? {}, null, 2)}
                  className="rounded-lg border border-gray-300 px-3 py-2 font-mono font-normal"
                />
                <code className="break-all text-xs font-normal text-gray-600">
                  {example}
                </code>
              </label>
            ))}
          </div>
          {!plan && (
            <div>
              <h3 className="text-sm font-semibold">
                Initial recurring prices
              </h3>
              <p className="mt-1 text-sm text-gray-600">
                Add at least one price in US cents. For example, 2900 is $29.00.
              </p>
              <div className="mt-3 grid gap-4 sm:grid-cols-2">
                <PriceAmount name="month" label="Monthly amount" />
                <PriceAmount name="year" label="Yearly amount" />
              </div>
            </div>
          )}
          {error && (
            <p role="alert" className="text-sm text-red-700">
              {error}
            </p>
          )}
          {feedback && (
            <p role="status" className="text-sm text-green-800">
              {feedback}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <Button type="submit">
              {busy ? 'Saving…' : plan ? 'Save changes' : 'Create plan'}
            </Button>
            {!plan && (
              <Link
                href="/admin/plans"
                className={buttonVariants({ variant: 'outline' })}
              >
                Cancel
              </Link>
            )}
          </div>
        </fieldset>
      </form>
    </SettingsCard>
  );
}
