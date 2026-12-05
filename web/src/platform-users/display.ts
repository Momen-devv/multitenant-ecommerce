import type {
  ApiOptions,
  PlatformRole,
  PlatformUser,
} from '@/lib/api/contracts';

export const usersPath = '/admin/users';
export const pageSize = 20;
export const platformRoles = ['user', 'platformSuperAdmin'] as const;
export const selectClass =
  'h-10 rounded-lg border border-gray-300 bg-white px-3 text-sm';
export const tableCell = 'px-4 py-3 text-left align-top';

type SearchParams = Record<string, string | string[] | undefined>;
type UsersQuery = NonNullable<
  ApiOptions<'/api/v1/platform/users', 'get'>['query']
>;

export function usersQuery(params: SearchParams) {
  const offset = Number(params.offset);
  const searchValue =
    typeof params.searchValue === 'string'
      ? params.searchValue.trim().slice(0, 100)
      : '';

  return {
    searchValue: searchValue || undefined,
    searchField: params.searchField === 'name' ? 'name' : 'email',
    sortBy:
      params.sortBy === 'email' || params.sortBy === 'name'
        ? params.sortBy
        : 'createdAt',
    sortDirection: params.sortDirection === 'asc' ? 'asc' : 'desc',
    offset: Number.isSafeInteger(offset) && offset > 0 ? offset : 0,
    limit: pageSize,
  } satisfies UsersQuery;
}

export function usersHref(path: string, query: ReturnType<typeof usersQuery>) {
  const params = new URLSearchParams();
  if (query.searchValue) params.set('searchValue', query.searchValue);
  if (query.searchField !== 'email')
    params.set('searchField', query.searchField);
  if (query.sortBy !== 'createdAt') params.set('sortBy', query.sortBy);
  if (query.sortDirection !== 'desc')
    params.set('sortDirection', query.sortDirection);
  if (query.offset) params.set('offset', String(query.offset));
  return params.size ? `${path}?${params}` : path;
}

const roles: Record<PlatformRole, string> = {
  user: 'User',
  platformSuperAdmin: 'Platform super admin',
};

export function roleLabel(role?: string | null) {
  return (
    role
      ?.split(',')
      .map((value) => {
        const normalized = value.trim();
        const known = platformRoles.find((option) => option === normalized);
        return known ? roles[known] : normalized;
      })
      .join(', ') || 'User'
  );
}

export function isBanned(user: PlatformUser, now: number) {
  return Boolean(
    user.banned && (!user.banExpires || Date.parse(user.banExpires) > now),
  );
}

export function userDate(value: string) {
  return (
    new Intl.DateTimeFormat('en', {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: 'UTC',
    }).format(new Date(value)) + ' UTC'
  );
}
