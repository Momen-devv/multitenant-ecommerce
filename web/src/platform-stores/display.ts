import type { PlatformStore } from '@/lib/api/contracts';

export const storesPath = '/admin/stores';
export const storeStatuses = [
  'active',
  'owner_closed',
  'platform_suspended',
] as const satisfies readonly PlatformStore['status'][];
export const storeSorts = [
  { value: '', label: 'Default' },
  { value: 'name', label: 'Name A–Z' },
  { value: '-name', label: 'Name Z–A' },
  { value: '-createdAt', label: 'Newest created' },
  { value: '-updatedAt', label: 'Recently updated' },
] as const;

type SearchParams = Record<string, string | string[] | undefined>;

export function storeFilters(params: SearchParams) {
  const search = typeof params.search === 'string' ? params.search.trim() : '';
  return {
    search: search.length >= 2 ? search.slice(0, 100) : undefined,
    status: storeStatuses.find((value) => value === params.status),
    sort:
      storeSorts.find(({ value }) => value === params.sort)?.value || undefined,
    cursor:
      typeof params.cursor === 'string'
        ? params.cursor || undefined
        : undefined,
  };
}
