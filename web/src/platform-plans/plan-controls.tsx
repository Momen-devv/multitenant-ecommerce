'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition, type FormEvent } from 'react';
import { recurringPrice } from '@/billing/plan-cards';
import { ConfirmationDialog } from '@/dashboard/confirmation-dialog';
import { SettingsCard } from '@/dashboard/settings-card';
import { Button } from '@/dashboard/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from '@/dashboard/ui/table';
import { ApiError, api } from '@/lib/api/client';
import type { PlanPrice, PlatformPlan } from '@/lib/api/contracts';
import { selectClass, tableCell } from '@/platform-users/display';
import { PriceAmount } from './price-fields';

type Confirmation = { label: string; description: string; submit: () => void };

export function PlanControls({ plan }: { plan: PlatformPlan }) {
  const router = useRouter();
  const [busy, startTransition] = useTransition();
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const params = { id: plan.id };
  const ready =
    plan.provisioningStatus === 'ready' && Boolean(plan.stripeProductId);
  const sellable = plan.prices.some(
    (price) => price.isActive && price.stripePriceId,
  );
  const intervals = (['month', 'year'] as const).filter(
    (interval) =>
      !plan.prices.some(
        (price) =>
          price.currency.toLowerCase() === 'usd' &&
          price.interval === interval &&
          (price.isActive || !price.stripePriceId),
      ),
  );

  function run(
    action: () => Promise<unknown>,
    message: string,
    onSuccess?: () => void,
  ) {
    if (busy) return;
    setError('');
    setFeedback('');
    startTransition(async () => {
      try {
        await action();
        onSuccess?.();
        setConfirmation(null);
        setFeedback(message);
      } catch (failure) {
        setError(
          failure instanceof ApiError
            ? failure.message
            : 'Could not update the plan. Try again.',
        );
      } finally {
        router.refresh();
      }
    });
  }

  function confirm(next: Confirmation) {
    setError('');
    setFeedback('');
    setConfirmation(next);
  }

  function addPrice(
    amount: number,
    interval: PlanPrice['interval'],
    onSuccess?: () => void,
  ) {
    run(
      () =>
        api.request('/api/v1/platform/plans/{id}/prices', 'post', {
          params,
          body: { amount, interval, currency: 'usd' },
        }),
      'Price added.',
      onSuccess,
    );
  }

  function submitPrice(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const interval = data.get('interval');
    if (interval === 'month' || interval === 'year') {
      addPrice(Number(data.get('amount')), interval, () => form.reset());
    }
  }

  return (
    <>
      <SettingsCard labelledBy="plan-status-title">
        <h2 id="plan-status-title" className="text-lg font-semibold">
          Plan status
        </h2>
        <dl className="mt-3 flex flex-wrap gap-x-8 gap-y-2 text-sm">
          <div>
            <dt className="text-gray-600">Activation</dt>
            <dd className="font-medium">
              {plan.isActive ? 'Active' : 'Inactive'}
            </dd>
          </div>
          <div>
            <dt className="text-gray-600">Provisioning</dt>
            <dd className="font-medium capitalize">
              {plan.provisioningStatus}
            </dd>
          </div>
          <div>
            <dt className="text-gray-600">Public pricing</dt>
            <dd className="font-medium">
              {plan.isActive && ready && sellable ? 'Listed' : 'Hidden'}
            </dd>
          </div>
        </dl>
        {plan.provisioningError && (
          <p className="mt-3 break-words text-sm text-red-700">
            {plan.provisioningError}
          </p>
        )}
        {ready && !sellable && (
          <p className="mt-3 text-sm text-gray-600">
            Add an active price to make this plan sellable.
          </p>
        )}
        <div className="mt-4 flex flex-wrap gap-2">
          {ready &&
            (plan.isActive ? (
              <Button
                type="button"
                variant="destructive"
                disabled={busy}
                onClick={() =>
                  confirm({
                    label: 'Deactivate plan',
                    description: `Remove ${plan.name} from public pricing and new subscriptions?`,
                    submit: () =>
                      run(
                        () =>
                          api.request(
                            '/api/v1/platform/plans/{id}/deactivate',
                            'post',
                            { params },
                          ),
                        'Plan deactivated.',
                      ),
                  })
                }
              >
                Deactivate plan
              </Button>
            ) : (
              <Button
                type="button"
                disabled={busy || !sellable}
                onClick={() =>
                  run(
                    () =>
                      api.request(
                        '/api/v1/platform/plans/{id}/activate',
                        'post',
                        { params },
                      ),
                    'Plan activated.',
                  )
                }
              >
                Activate plan
              </Button>
            ))}
          {plan.provisioningStatus !== 'ready' && (
            <Button
              type="button"
              disabled={busy}
              onClick={() =>
                run(
                  () =>
                    api.request(
                      '/api/v1/platform/plans/{id}/provisioning/retry',
                      'post',
                      { params },
                    ),
                  'Provisioning retry requested.',
                )
              }
            >
              Retry provisioning
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={() =>
              startTransition(() => {
                router.refresh();
              })
            }
          >
            Refresh status
          </Button>
        </div>
      </SettingsCard>
      <SettingsCard labelledBy="plan-prices-title">
        <h2 id="plan-prices-title" className="text-lg font-semibold">
          Plan prices
        </h2>
        {plan.prices.length > 0 ? (
          <div className="mt-3 overflow-x-auto rounded-lg border border-gray-200">
            <Table className="text-sm">
              <TableHeader className="border-b bg-gray-50 text-gray-600">
                <TableRow>
                  {['Recurring price', 'Status', 'Actions'].map((heading) => (
                    <TableCell
                      key={heading}
                      isHeader
                      scope="col"
                      className={tableCell}
                    >
                      {heading}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-gray-200">
                {plan.prices.map((price) => (
                  <TableRow key={price.id}>
                    <TableCell className={tableCell}>
                      {recurringPrice(price)}
                    </TableCell>
                    <TableCell className={tableCell}>
                      {price.stripePriceId
                        ? price.isActive
                          ? 'Active'
                          : 'Inactive'
                        : 'Unprovisioned'}
                    </TableCell>
                    <TableCell className={tableCell}>
                      {price.isActive && price.stripePriceId && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={busy}
                          onClick={() =>
                            confirm({
                              label: 'Deactivate price',
                              description: `Remove the ${recurringPrice(price)} price from new subscriptions?`,
                              submit: () =>
                                run(
                                  () =>
                                    api.request(
                                      '/api/v1/platform/plans/{id}/prices/{priceId}/deactivate',
                                      'post',
                                      {
                                        params: {
                                          ...params,
                                          priceId: price.id,
                                        },
                                      },
                                    ),
                                  'Price deactivated.',
                                ),
                            })
                          }
                        >
                          Deactivate price
                        </Button>
                      )}
                      {ready &&
                        !price.stripePriceId &&
                        price.currency.toLowerCase() === 'usd' && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={busy}
                            onClick={() =>
                              addPrice(price.amount, price.interval)
                            }
                          >
                            Retry adding price
                          </Button>
                        )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <p className="mt-3 text-sm text-gray-600">No recurring prices.</p>
        )}
        {ready && intervals.length > 0 && (
          <form method="post" className="mt-4" onSubmit={submitPrice}>
            <fieldset
              disabled={busy}
              className="flex flex-wrap items-end gap-3"
            >
              <PriceAmount name="amount" label="Amount in US cents" required />
              <label className="grid gap-1.5 text-sm font-medium">
                Billing interval
                <select
                  name="interval"
                  className={selectClass}
                  key={intervals.join()}
                >
                  {intervals.map((interval) => (
                    <option key={interval} value={interval}>
                      {interval === 'month' ? 'Monthly' : 'Yearly'}
                    </option>
                  ))}
                </select>
              </label>
              <Button type="submit">Add price</Button>
            </fieldset>
          </form>
        )}
      </SettingsCard>
      <div aria-live="polite">
        {busy && <p className="text-sm text-gray-600">Updating plan…</p>}
        {feedback && <p className="text-sm text-green-800">{feedback}</p>}
        {error && !confirmation && (
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
        )}
      </div>
      {confirmation && (
        <ConfirmationDialog
          title={confirmation.label}
          label={confirmation.label}
          description={confirmation.description}
          busy={busy}
          error={error}
          onClose={() => setConfirmation(null)}
          onSubmit={(event) => {
            event.preventDefault();
            confirmation.submit();
          }}
        />
      )}
    </>
  );
}
