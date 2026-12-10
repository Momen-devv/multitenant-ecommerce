import type { components } from '@/lib/api/schema';

export const adminTabs = [
  { id: 'overview', title: 'Overview' },
  { id: 'stores-users', title: 'Stores & Users' },
  { id: 'subscriptions', title: 'Subscriptions' },
] as const;

export const ownerTabs = [
  { id: 'overview', title: 'Overview' },
  { id: 'sales-orders', title: 'Sales & Orders' },
  { id: 'products-inventory', title: 'Products & Inventory' },
  { id: 'storefront', title: 'Storefront' },
] as const;

export type AdminTab = (typeof adminTabs)[number]['id'];
export type OwnerTab = (typeof ownerTabs)[number]['id'];
export type AnalysisView =
  | { scope: 'admin'; tab: AdminTab }
  | { scope: 'owner'; tab: OwnerTab };
export type AnalysisReport = components['schemas']['AnalysisReportDto'];
export type AnalysisChart = components['schemas']['AnalysisChartDto'];
export type AnalysisRow = components['schemas']['AnalysisRowDto'];

export type Filters = {
  days?: 7 | 30 | 90;
  zone?: string;
  method?: 'online' | 'cash_on_delivery';
  currency?: string;
  chartCurrency?: string;
  table?: string;
  page?: number;
  segment?: string;
  stockSort?: 'available' | 'reserved' | 'product';
};

export function reportFilters(
  query: Record<string, string | string[] | undefined>,
): Filters {
  const plain = (key: string) =>
    typeof query[key] === 'string' ? query[key] : undefined;
  const days = Number(plain('days'));
  const page = Number(plain('page'));
  const method = plain('method');
  const stockSort = plain('stockSort');
  return {
    days: days === 7 || days === 30 || days === 90 ? days : undefined,
    zone: plain('zone')?.slice(0, 80),
    method:
      method === 'online' || method === 'cash_on_delivery' ? method : undefined,
    currency: plain('currency'),
    chartCurrency: plain('chartCurrency'),
    table: plain('table'),
    page:
      Number.isInteger(page) && page > 0 && page <= 2147483647
        ? page
        : undefined,
    segment: plain('segment'),
    stockSort:
      stockSort === 'available' ||
      stockSort === 'reserved' ||
      stockSort === 'product'
        ? stockSort
        : undefined,
  };
}

export function analysisHref(
  scope: AnalysisView['scope'],
  tab: string,
  filters: Filters = {},
  hash?: string,
) {
  const root = scope === 'admin' ? '/admin/analysis' : '/manage/analysis';
  const path = tab === 'overview' ? root : `${root}/${tab}`;
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(filters))
    if (value) query.set(key, String(value));
  return `${path}${query.size ? `?${query}` : ''}${hash ? `#${hash}` : ''}`;
}

export function recordHref(row: AnalysisRow, canViewProducts: boolean) {
  switch (row.target) {
    case 'store':
      return `/admin/stores/${row.id}`;
    case 'subscription':
      return `/admin/stores/${row.storeId}?subscriptionId=${row.id}#subscription`;
    case 'order':
      return `/manage/orders/${row.id}`;
    case 'product':
      return canViewProducts
        ? `/manage/products/${row.productId ?? row.id}`
        : undefined;
  }
}
