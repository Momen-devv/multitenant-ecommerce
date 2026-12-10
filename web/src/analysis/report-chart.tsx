'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import type { AnalysisChart } from './navigation';

const shortDate = new Intl.DateTimeFormat('en', {
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
});

function pointLabel(point: AnalysisChart['points'][number]) {
  if (!point.start) return point.label;
  return `${shortDate.format(new Date(`${point.label}T00:00:00Z`))}${point.partial ? ' (partial)' : ''}`;
}

export function ReportChart({
  chart,
  format,
  detailHref,
  tableHref,
  controls,
  onNavigate,
}: {
  chart: AnalysisChart;
  format: (value: number) => string;
  detailHref?: (segment?: string) => string;
  tableHref?: string;
  controls?: ReactNode;
  onNavigate?: (href: string) => void;
}) {
  const maximum = Math.max(1, ...chart.points.map(({ value }) => value));
  const present = chart.points.some(({ value }) => value !== 0);
  const x = (index: number) =>
    chart.points.length > 1
      ? 8 + (index * 584) / (chart.points.length - 1)
      : 300;
  const y = (value: number) => 138 - (value * 124) / maximum;

  return (
    <figure
      id={chart.currency ? 'sales-trend' : undefined}
      tabIndex={chart.currency ? -1 : undefined}
      className="min-w-0 scroll-mt-24 rounded-2xl border border-gray-200 bg-white p-4"
    >
      <figcaption>
        <h3 className="font-semibold">
          {chart.title}
          {chart.currency ? ` · ${chart.currency.toUpperCase()}` : ''}
        </h3>
        <p className="mt-1 text-sm text-gray-600">{chart.description}</p>
        {controls}
        {tableHref && (
          <Link
            className="mt-3 inline-block text-sm font-medium text-brand-700 underline"
            href={tableHref}
            prefetch={false}
            onNavigate={() => onNavigate?.(tableHref)}
          >
            View all groups
          </Link>
        )}
      </figcaption>
      {!present ? (
        <p className="mt-5 rounded-lg bg-gray-50 p-4 text-sm text-gray-600">
          No recorded activity.
        </p>
      ) : (
        <div aria-hidden="true" className="mt-5">
          {chart.kind === 'horizontal' ? (
            <div className="space-y-3">
              {chart.points.map((point, index) => (
                <div key={index}>
                  <div className="mb-1 flex justify-between gap-3 text-xs font-medium">
                    <span>{point.label}</span>
                    <span className="shrink-0">{format(point.value)}</span>
                  </div>
                  <div className="h-2 rounded-full bg-gray-100">
                    <div
                      className="h-full rounded-full bg-linear-to-r from-brand-500 to-brand-700"
                      style={{ width: `${(point.value * 100) / maximum}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <>
              <div className="mb-1 text-xs text-gray-600">
                {format(maximum)}
              </div>
              {chart.kind === 'line' ? (
                <svg
                  viewBox="0 0 600 144"
                  className="h-32 w-full overflow-visible text-brand-600 sm:h-40"
                  preserveAspectRatio="none"
                >
                  <line
                    x1="0"
                    y1="138"
                    x2="600"
                    y2="138"
                    className="stroke-gray-300"
                    vectorEffect="non-scaling-stroke"
                  />
                  <line
                    x1="0"
                    y1="76"
                    x2="600"
                    y2="76"
                    className="stroke-gray-200"
                    strokeDasharray="4 5"
                    vectorEffect="non-scaling-stroke"
                  />
                  <polyline
                    points={chart.points
                      .map((point, index) => `${x(index)},${y(point.value)}`)
                      .join(' ')}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                  />
                  {chart.points.map((point, index) => (
                    <circle
                      key={point.label}
                      cx={x(index)}
                      cy={y(point.value)}
                      r={point.partial ? 4 : 2.5}
                      className={point.partial ? 'fill-white' : 'fill-current'}
                      stroke="currentColor"
                      vectorEffect="non-scaling-stroke"
                    />
                  ))}
                </svg>
              ) : (
                <div className="flex h-32 items-end gap-1 border-b border-gray-300 sm:h-40 sm:gap-2">
                  {chart.points.map((point, index) => (
                    <div
                      key={index}
                      className={`flex-1 rounded-t ${point.partial ? 'border-2 border-dashed border-brand-600 bg-brand-100' : 'bg-brand-600'}`}
                      style={{
                        height: `${(point.value * 100) / maximum}%`,
                        minHeight: point.value > 0 ? 2 : 0,
                        borderWidth: point.value === 0 ? 0 : undefined,
                      }}
                    />
                  ))}
                </div>
              )}
              <div className="mt-2 flex flex-wrap justify-between gap-2 text-xs text-gray-600">
                <span>{pointLabel(chart.points[0])}</span>
                {chart.points.length > 1 && (
                  <span>
                    {pointLabel(chart.points[chart.points.length - 1])}
                  </span>
                )}
              </div>
            </>
          )}
        </div>
      )}
      {chart.points.length > 0 && (
        <details className="mt-4 border-t border-gray-100 pt-3 text-sm">
          <summary className="cursor-pointer font-medium text-brand-700">
            {detailHref ? 'View values and records' : 'View chart data'}
          </summary>
          <table className="mt-2 w-full text-left">
            <caption className="sr-only">{chart.title} values</caption>
            <thead>
              <tr>
                <th scope="col" className="py-1">
                  {chart.points[0].start ? 'Period starts' : 'Group'}
                </th>
                <th scope="col" className="py-1 text-right">
                  Value
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {chart.points.map((point, index) => {
                const href = point.segment
                  ? detailHref?.(point.segment)
                  : undefined;
                return (
                  <tr key={index}>
                    <th scope="row" className="py-1.5 font-normal">
                      {href ? (
                        <Link
                          className="text-brand-700 underline"
                          href={href}
                          prefetch={false}
                          onNavigate={() => onNavigate?.(href)}
                        >
                          {pointLabel(point)}
                        </Link>
                      ) : (
                        pointLabel(point)
                      )}
                    </th>
                    <td className="py-1.5 text-right tabular-nums">
                      {format(point.value)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </details>
      )}
    </figure>
  );
}
