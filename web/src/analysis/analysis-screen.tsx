'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { Button } from '@/dashboard/ui/button';
import { api, ApiError, getSessionChangeChannel } from '@/lib/api/client';
import { accountProfilePath } from '@/lib/navigation';
import {
  adminTabs,
  analysisHref,
  ownerTabs,
  recordHref,
  type AnalysisReport,
  type AnalysisView,
  type Filters,
} from './navigation';

const ReportChart = dynamic(
  () => import('./report-chart').then((module) => module.ReportChart),
  {
    loading: () => (
      <p className="rounded-2xl border border-gray-200 bg-white p-5 text-sm">
        Loading chart…
      </p>
    ),
  },
);
const selectStyle =
  'min-h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm';
const textLink =
  'font-medium text-brand-700 underline decoration-brand-300 underline-offset-2 hover:decoration-current';
const panel = 'rounded-2xl border border-gray-200 bg-white';
const overviewWorklists = new Set([
  'billing',
  'onboarding',
  'awaiting-shipment',
  'stock',
]);
const dateColumns = new Set([
  'Created',
  'First order',
  'Period ends',
  'Placed',
]);

export function AnalysisScreen({
  view,
  filters,
  owner,
  adminZone = 'UTC',
  summary = false,
}: {
  view: AnalysisView;
  filters: Filters;
  owner?: { id: string; name: string; canViewProducts: boolean };
  adminZone?: string;
  summary?: boolean;
}) {
  const router = useRouter();
  const request = useRef<AbortController | null>(null);
  const focusedDrillDown = useRef(false);
  const [report, setReport] = useState<AnalysisReport>();
  const [pending, setPending] = useState(true);
  const [navigating, setNavigating] = useState(false);
  const [locked, setLocked] = useState(false);
  const [error, setError] = useState('');
  const tabs = owner ? ownerTabs : adminTabs;
  const title = tabs.find(({ id }) => id === view.tab)?.title;
  const zone = filters.zone ?? report?.period.zone ?? (owner ? '' : adminZone);
  const common = { days: filters.days ?? 30, zone };
  const days = filters.days ?? 30;

  const load = useCallback(
    async (refresh = false) => {
      if (request.current) return;
      const operation = new AbortController();
      request.current = operation;
      setPending(true);
      setError('');
      const query = {
        ...filters,
        zone:
          filters.zone ??
          (owner
            ? Intl.DateTimeFormat().resolvedOptions().timeZone
            : adminZone),
        refresh: refresh ? ('1' as const) : undefined,
      };
      const signal = AbortSignal.any([
        operation.signal,
        AbortSignal.timeout(15_000),
      ]);
      try {
        const response =
          view.scope === 'admin'
            ? await api.request('/api/v1/platform/analysis/{report}', 'get', {
                params: { report: view.tab },
                query,
                signal,
              })
            : await api.request('/api/v1/stores/me/analysis/{report}', 'get', {
                params: { report: view.tab },
                query,
                signal,
                headers: { 'x-expected-store-id': owner!.id },
              });
        if (!response.body.data) throw new Error('Missing report data.');
        if (!operation.signal.aborted) setReport(response.body.data);
      } catch (failure) {
        if (operation.signal.aborted) return;
        if (
          failure instanceof ApiError &&
          ([401, 403, 404].includes(failure.status) ||
            failure.code === 'ACTIVE_STORE_CHANGED')
        ) {
          setReport(undefined);
          setLocked(true);
          return;
        }
        setError(
          failure instanceof ApiError && failure.kind === 'validation'
            ? failure.message
            : 'The report could not be loaded. Try again shortly.',
        );
      } finally {
        if (request.current === operation) {
          request.current = null;
          setPending(false);
        }
      }
    },
    [adminZone, filters, owner, view],
  );

  useEffect(() => {
    let mounted = true;
    queueMicrotask(() => {
      if (mounted) void load();
    });
    const channel = getSessionChangeChannel();
    const onSessionChange = (event: MessageEvent) => {
      if (
        event.data === 'changed' ||
        (owner && event.data === 'store-changed')
      ) {
        request.current?.abort();
        request.current = null;
        setReport(undefined);
        setLocked(true);
      }
    };
    channel?.addEventListener('message', onSessionChange);
    return () => {
      mounted = false;
      request.current?.abort();
      request.current = null;
      channel?.removeEventListener('message', onSessionChange);
    };
  }, [load, owner]);

  useEffect(() => {
    if (summary || !report || focusedDrillDown.current) return;
    const anchor = window.location.hash.slice(1);
    if (anchor !== filters.table && anchor !== 'sales-trend') return;
    const target = document.getElementById(anchor);
    if (!target) return;
    focusedDrillDown.current = true;
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: 'start' });
  }, [filters.table, report, summary]);

  if (summary) {
    return (
      <section aria-labelledby="dashboard-activity" className="mt-6 space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="dashboard-activity" className="text-lg font-semibold">
            Activity overview
          </h2>
          <Link
            href={analysisHref(view.scope, 'overview')}
            className={`text-sm ${textLink}`}
          >
            View full analytics
          </Link>
        </div>
        {report && !locked ? (
          <>
            <p className="text-sm text-gray-600">
              Last {report.period.days} days, including today.
              {owner
                ? ' Inventory shows current availability.'
                : ' Status charts show current figures.'}
            </p>
            {report.coverageNotice && (
              <p className="text-sm text-gray-600">{report.coverageNotice}</p>
            )}
            <div className="grid gap-4 lg:grid-cols-2">
              {report.charts.map((chart) => (
                <ReportChart
                  key={chart.title}
                  chart={chart}
                  format={(value) =>
                    formatValue(
                      value,
                      chart.currency,
                      chart.currency ? 'money' : 'number',
                    )
                  }
                  detailHref={
                    chart.table
                      ? (segment) =>
                          analysisHref(
                            view.scope,
                            'overview',
                            {
                              days,
                              zone: report.period.zone,
                              table: chart.table,
                              segment,
                            },
                            chart.table,
                          )
                      : undefined
                  }
                />
              ))}
            </div>
          </>
        ) : (
          <p role="status" className={`${panel} p-4 text-sm text-gray-600`}>
            {locked
              ? 'Analytics access changed. Reload the page to try again.'
              : error || 'Loading charts…'}
            {error && (
              <button
                type="button"
                className={`ml-2 ${textLink}`}
                onClick={() => void load(true)}
              >
                Retry
              </button>
            )}
          </p>
        )}
      </section>
    );
  }

  function navigate(href: string) {
    const next = new URL(href, window.location.origin);
    if (
      `${next.pathname}${next.search}` ===
      `${window.location.pathname}${window.location.search}`
    )
      return;
    request.current?.abort();
    request.current = null;
    setNavigating(true);
  }

  const href = (next: Filters, hash?: string) =>
    analysisHref(
      view.scope,
      view.tab,
      { ...common, ...filters, ...next },
      hash,
    );
  const drill = (table: string, segment?: string, page?: number) =>
    href({ table, segment, page }, table);
  const timeZone = report?.period.zone ?? zone;
  const details = !navigating && !locked ? report : undefined;

  const attentionTables =
    view.tab === 'overview'
      ? (details?.tables.filter(({ id }) => overviewWorklists.has(id)) ?? [])
      : [];
  const periodTables =
    details?.tables.filter(({ id }) => !overviewWorklists.has(id)) ?? [];
  const renderTable = (table: AnalysisReport['tables'][number]) => (
    <section
      key={table.id}
      id={table.id}
      tabIndex={-1}
      className={`${panel} scroll-mt-24`}
      aria-labelledby={`${table.id}-title`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 p-4">
        <div>
          <h3 id={`${table.id}-title`} className="font-semibold">
            {table.title}{' '}
            <span className="text-sm font-normal text-gray-600">
              ({table.total.toLocaleString('en')})
            </span>
          </h3>
          {table.id === 'stock' && (
            <p className="mt-1 text-sm text-gray-600">
              Low stock is 1–5 available units. Out of stock is 0.
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {table.segment && (
            <Link
              prefetch={false}
              href={drill(table.id)}
              onNavigate={() => navigate(drill(table.id))}
              className={textLink}
            >
              Clear table filter
            </Link>
          )}
          {table.id === 'stock' && (
            <label className="flex items-center gap-2 text-sm">
              Sort stock
              <select
                className={selectStyle}
                value={filters.stockSort ?? 'available'}
                onChange={(event) => {
                  const next = href(
                    {
                      table: 'stock',
                      segment: table.segment,
                      page: undefined,
                      stockSort: event.target.value as Filters['stockSort'],
                    },
                    'stock',
                  );
                  navigate(next);
                  router.push(next);
                }}
              >
                <option value="available">Available</option>
                <option value="reserved">Reserved</option>
                <option value="product">Product</option>
              </select>
            </label>
          )}
        </div>
      </div>
      {table.rows.length ? (
        <div
          className="overflow-x-auto"
          tabIndex={0}
          role="region"
          aria-label={table.title}
        >
          <table className="w-full border-t border-gray-200 text-left text-sm">
            <thead className="bg-gray-50 text-gray-700">
              <tr>
                {table.columns.map((column) => (
                  <th key={column} scope="col" className="px-4 py-2">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {table.rows.map((row) => {
                const link = recordHref(row, Boolean(owner?.canViewProducts));
                return (
                  <tr key={row.id}>
                    <th scope="row" className="px-4 py-2 text-left font-medium">
                      {link ? (
                        <Link href={link} prefetch={false} className={textLink}>
                          {row.label}
                        </Link>
                      ) : (
                        row.label
                      )}
                    </th>
                    {row.cells.map((cell, index) => (
                      <td key={index} className="px-4 py-2">
                        {dateColumns.has(table.columns[index + 1]) &&
                        Number.isFinite(Date.parse(cell)) ? (
                          <time dateTime={cell}>
                            {displayDate(cell, timeZone)}
                          </time>
                        ) : (
                          cell
                        )}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="border-t border-gray-100 p-4 text-sm text-gray-600">
          No matching records.
        </p>
      )}
      {table.total > table.pageSize && (
        <nav
          aria-label={`${table.title} pages`}
          className="flex items-center justify-end gap-3 border-t border-gray-200 p-4 text-sm"
        >
          {table.page > 1 && (
            <Link
              href={drill(table.id, table.segment, table.page - 1)}
              prefetch={false}
              className={textLink}
              onNavigate={() =>
                navigate(drill(table.id, table.segment, table.page - 1))
              }
            >
              Previous
            </Link>
          )}
          <span>
            Page {table.page} of {Math.ceil(table.total / table.pageSize)}
          </span>
          {table.page * table.pageSize < table.total && (
            <Link
              href={drill(table.id, table.segment, table.page + 1)}
              prefetch={false}
              className={textLink}
              onNavigate={() =>
                navigate(drill(table.id, table.segment, table.page + 1))
              }
            >
              Next
            </Link>
          )}
        </nav>
      )}
    </section>
  );

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">Analyses</h1>
        {owner && <p className="mt-1 text-sm text-gray-600">{owner.name}</p>}
        <nav
          aria-label="Reports"
          className="mt-4 flex flex-wrap gap-1 rounded-xl border border-gray-200 bg-white p-1.5"
        >
          {tabs.map((tab) => {
            const tabHref = analysisHref(
              view.scope,
              tab.id,
              tab.id === view.tab ? { ...common, ...filters } : common,
            );
            return (
              <Link
                key={tab.id}
                href={tabHref}
                prefetch={false}
                onNavigate={() => navigate(tabHref)}
                aria-current={tab.id === view.tab ? 'page' : undefined}
                className={`rounded-lg px-3 py-2 text-sm font-medium ${tab.id === view.tab ? 'bg-brand-50 text-brand-800' : 'text-gray-700 hover:bg-gray-100'}`}
              >
                {tab.title}
              </Link>
            );
          })}
        </nav>
      </header>

      <section aria-labelledby="report-title" className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="report-title" className="text-xl font-semibold">
            {title}
          </h2>
          {details && (
            <p className="text-sm text-gray-600" role="status">
              Last updated{' '}
              <time dateTime={details.builtAt}>
                {displayDate(details.builtAt, timeZone, 'medium')}
              </time>
            </p>
          )}
        </div>
        {!locked && (
          <form
            key={zone}
            className={`${panel} flex flex-wrap items-end gap-3 p-4`}
            aria-label="Report filters"
            onSubmit={(event) => {
              event.preventDefault();
              const fields = new FormData(event.currentTarget);
              const next = analysisHref(view.scope, view.tab, {
                days: Number(fields.get('days')) as Filters['days'],
                zone: String(fields.get('zone')).trim() || undefined,
                method: (fields.get('method') ||
                  undefined) as Filters['method'],
                currency: (fields.get('currency') ||
                  undefined) as Filters['currency'],
                chartCurrency: filters.chartCurrency,
              });
              navigate(next);
              router.push(next);
            }}
          >
            <label className="grid min-w-32 flex-1 gap-1 text-sm font-medium">
              Date range
              <select name="days" defaultValue={days} className={selectStyle}>
                {[7, 30, 90].map((day) => (
                  <option value={day} key={day}>
                    Last {day} days
                  </option>
                ))}
              </select>
            </label>
            <label className="grid min-w-36 flex-1 gap-1 text-sm font-medium">
              Time zone
              <input
                name="zone"
                defaultValue={zone}
                placeholder={owner ? 'Your time zone' : 'UTC'}
                maxLength={80}
                className={selectStyle}
              />
            </label>
            {view.tab === 'sales-orders' && (
              <label className="grid min-w-36 flex-1 gap-1 text-sm font-medium">
                Payment method
                <select
                  name="method"
                  defaultValue={filters.method ?? ''}
                  className={selectStyle}
                >
                  <option value="">All methods</option>
                  {(!details?.coverageNotice ||
                    filters.method === 'online') && (
                    <option value="online">Online</option>
                  )}
                  <option value="cash_on_delivery">Cash on delivery</option>
                </select>
              </label>
            )}
            {owner &&
              (view.tab === 'overview' || view.tab === 'sales-orders') && (
                <label className="grid min-w-28 flex-1 gap-1 text-sm font-medium">
                  Currency
                  <select
                    name="currency"
                    defaultValue={filters.currency ?? ''}
                    className={selectStyle}
                  >
                    <option value="">All currencies</option>
                    {Array.from(
                      new Set([
                        ...(details?.currencies ?? []),
                        ...(filters.currency ? [filters.currency] : []),
                      ]),
                    ).map((code) => (
                      <option key={code} value={code}>
                        {code.toUpperCase()}
                      </option>
                    ))}
                  </select>
                </label>
              )}
            <div className="flex gap-2">
              <Button type="submit" variant="outline" disabled={navigating}>
                Apply filters
              </Button>
              <Button
                type="button"
                onClick={() => void load(true)}
                disabled={pending || navigating}
              >
                <RefreshCw
                  aria-hidden="true"
                  className={`size-4 ${pending && details ? 'motion-safe:animate-spin' : ''}`}
                />
                {pending && details ? 'Refreshing…' : 'Refresh'}
              </Button>
            </div>
          </form>
        )}
        {details && (
          <p className="text-sm text-gray-600">
            {displayDate(details.period.start, timeZone, null)} –{' '}
            {displayDate(details.period.through, timeZone, null)} ·{' '}
            {details.period.zone} · Today is partial
          </p>
        )}
        {locked ? (
          <div className={`${panel} p-5`} role="alert">
            <p className="mb-2">
              {owner
                ? 'The active store or your access changed.'
                : 'Your access to this report changed.'}
            </p>
            <Link
              href={owner ? '/manage' : accountProfilePath}
              prefetch={false}
              className={textLink}
            >
              {owner ? 'Open store management' : 'Open your profile'}
            </Link>
          </div>
        ) : navigating || (pending && !details) ? (
          <div className={`${panel} p-6`} role="status">
            Loading report…
          </div>
        ) : null}
        {error && !locked && !navigating && (
          <div
            className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm"
            role="alert"
          >
            <p>
              {error}
              {details ? ' The last successful report is shown below.' : ''}
            </p>
            <button
              type="button"
              className={`${textLink} mt-2`}
              onClick={() => void load(true)}
            >
              Retry
            </button>
          </div>
        )}

        {details && (
          <div className="space-y-5" aria-busy={pending}>
            {details.coverageNotice && (
              <p className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm">
                {details.coverageNotice}
              </p>
            )}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {details.metrics.map((metric) => {
                const metricHref =
                  metric.table && drill(metric.table, metric.segment);
                const change =
                  metric.previous === undefined || metric.value === null
                    ? null
                    : metric.value - metric.previous;
                const delta =
                  change === null
                    ? null
                    : metric.previous
                      ? new Intl.NumberFormat('en', {
                          style: 'percent',
                          maximumFractionDigits: 1,
                          signDisplay: 'exceptZero',
                        }).format(change / metric.previous)
                      : new Intl.NumberFormat('en', {
                          signDisplay: 'exceptZero',
                        }).format(change);
                return (
                  <article
                    key={`${metric.label}-${metric.currency ?? ''}`}
                    className={`${panel} p-4`}
                  >
                    <p className="text-xs font-medium uppercase tracking-wide text-gray-600">
                      {metric.scope === 'now' ? 'Now' : 'Selected period'}
                    </p>
                    <h3 className="mt-1 text-sm font-semibold">
                      {metric.label}
                    </h3>
                    <p className="mt-1 text-2xl font-semibold tabular-nums">
                      {metricHref ? (
                        <Link
                          prefetch={false}
                          onNavigate={() => navigate(metricHref)}
                          className={textLink}
                          href={metricHref}
                        >
                          {formatValue(
                            metric.value,
                            metric.currency,
                            metric.format,
                          )}
                          <span className="sr-only">
                            {' '}
                            · {metric.label} details
                          </span>
                        </Link>
                      ) : (
                        formatValue(
                          metric.value,
                          metric.currency,
                          metric.format,
                        )
                      )}
                    </p>
                    {delta !== null && (
                      <p className="mt-1 text-sm font-medium text-gray-700">
                        {delta} vs. previous
                      </p>
                    )}
                    <p className="mt-2 text-sm text-gray-600">
                      {metric.definition}
                    </p>
                  </article>
                );
              })}
            </div>
            <div
              className={
                details.charts.length > 1
                  ? 'grid gap-4 lg:grid-cols-2'
                  : 'grid gap-4'
              }
            >
              {details.charts.map((chart) => {
                const chartTable = chart.table;
                const canDrill =
                  chartTable && chart.points.some((point) => point.segment);
                return (
                  <ReportChart
                    key={chart.title}
                    chart={chart}
                    format={(value) =>
                      formatValue(
                        value,
                        chart.currency,
                        chart.currency ? 'money' : 'number',
                      )
                    }
                    detailHref={
                      canDrill
                        ? (segment) => drill(chartTable, segment)
                        : undefined
                    }
                    tableHref={
                      chartTable === 'subscription-breakdown'
                        ? drill(chartTable)
                        : undefined
                    }
                    controls={
                      chart.currency &&
                      !filters.currency &&
                      (details.chartCurrencies?.length ?? 0) > 1 ? (
                        <label className="mt-3 grid w-fit gap-1 text-sm font-medium">
                          Chart currency
                          <select
                            className={selectStyle}
                            value={chart.currency}
                            onChange={(event) => {
                              const next = href(
                                { chartCurrency: event.target.value },
                                'sales-trend',
                              );
                              navigate(next);
                              router.push(next);
                            }}
                          >
                            {details.chartCurrencies?.map((code) => (
                              <option key={code} value={code}>
                                {code.toUpperCase()}
                              </option>
                            ))}
                          </select>
                        </label>
                      ) : undefined
                    }
                    onNavigate={navigate}
                  />
                );
              })}
            </div>
            {attentionTables.length > 0 && (
              <section className="space-y-4" aria-labelledby="needs-attention">
                <h3 id="needs-attention" className="text-lg font-semibold">
                  Needs attention
                </h3>
                {attentionTables.map(renderTable)}
              </section>
            )}
            {periodTables.length > 0 && view.tab === 'overview' && (
              <section className="space-y-4" aria-labelledby="period-records">
                <h3 id="period-records" className="text-lg font-semibold">
                  Period records
                </h3>
                {periodTables.map(renderTable)}
              </section>
            )}
            {view.tab !== 'overview' && details.tables.map(renderTable)}
            {details.coverage.length > 0 && (
              <details className={`${panel} p-4 text-sm text-gray-700`}>
                <summary className="cursor-pointer font-semibold">
                  Data coverage
                </summary>
                <ul className="mt-2 list-disc space-y-1 pl-5">
                  {details.coverage.map((note) => (
                    <li key={note}>{note}</li>
                  ))}
                </ul>
              </details>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

function formatValue(value: number | null, currency?: string, format?: string) {
  if (value === null) return 'Unavailable';
  if (format === 'money' && currency) {
    const formatter = new Intl.NumberFormat('en', {
      style: 'currency',
      currency: currency.toUpperCase(),
      currencyDisplay: 'code',
    });
    return formatter.format(
      value / 10 ** (formatter.resolvedOptions().maximumFractionDigits ?? 2),
    );
  }
  return new Intl.NumberFormat(
    'en',
    format === 'percent' ? { style: 'percent', maximumFractionDigits: 1 } : {},
  ).format(value);
}

function displayDate(
  timestamp: string,
  timeZone: string,
  timeStyle: 'short' | 'medium' | null = 'short',
) {
  return new Intl.DateTimeFormat('en', {
    timeZone: timeZone || 'UTC',
    dateStyle: 'medium',
    ...(timeStyle ? { timeStyle } : {}),
  }).format(new Date(timestamp));
}
