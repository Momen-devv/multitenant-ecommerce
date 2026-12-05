import type { Metadata } from 'next';
import Link from 'next/link';
import { DashboardShell } from '@/dashboard/shell';
import { buttonVariants } from '@/dashboard/ui/button';
import { Input } from '@/dashboard/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from '@/dashboard/ui/table';
import { getServerApi } from '@/lib/api/server';
import {
  isBanned,
  pageSize,
  roleLabel,
  selectClass,
  tableCell,
  userDate,
  usersHref,
  usersPath,
  usersQuery,
} from '@/platform-users/display';
import {
  readPlatformUsers,
  requirePlatformUsersAccess,
} from '@/platform-users/server';

export const metadata: Metadata = { title: 'Platform users' };

export default async function PlatformUsersPage({
  searchParams,
}: PageProps<'/admin/users'>) {
  const access = await requirePlatformUsersAccess(usersPath, searchParams);
  const query = usersQuery(await searchParams);
  const api = await getServerApi();
  const {
    body: { data },
  } = await readPlatformUsers(() =>
    api.request('/api/v1/platform/users', 'get', { query }),
  );
  const { users, total } = data;
  const now = Date.now();

  return (
    <DashboardShell access={access}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Platform users</h1>
        <Link
          className={buttonVariants()}
          href={usersHref(`${usersPath}/new`, query)}
          prefetch={false}
        >
          Create user
        </Link>
      </div>
      <section
        aria-label="Users"
        className="mt-6 rounded-2xl border border-gray-200 bg-white"
      >
        <form
          action={usersPath}
          key={usersHref(usersPath, { ...query, offset: 0 })}
          className="flex flex-wrap items-end gap-3 p-4"
        >
          <label className="grid gap-1.5 text-sm font-medium">
            Search users
            <Input
              name="searchValue"
              defaultValue={query.searchValue}
              maxLength={100}
            />
          </label>
          <label className="grid gap-1.5 text-sm font-medium">
            Search by
            <select
              name="searchField"
              className={selectClass}
              defaultValue={query.searchField}
            >
              <option value="email">Email</option>
              <option value="name">Name</option>
            </select>
          </label>
          <label className="grid gap-1.5 text-sm font-medium">
            Sort by
            <select
              name="sortBy"
              className={selectClass}
              defaultValue={query.sortBy}
            >
              <option value="createdAt">Created</option>
              <option value="email">Email</option>
              <option value="name">Name</option>
            </select>
          </label>
          <label className="grid gap-1.5 text-sm font-medium">
            Direction
            <select
              name="sortDirection"
              className={selectClass}
              defaultValue={query.sortDirection}
            >
              <option value="desc">Descending</option>
              <option value="asc">Ascending</option>
            </select>
          </label>
          <button
            type="submit"
            className={buttonVariants({ variant: 'outline' })}
          >
            Apply
          </button>
          <Link
            href={usersPath}
            className={buttonVariants({ variant: 'ghost' })}
            prefetch={false}
          >
            Clear
          </Link>
        </form>
        {users.length ? (
          <div className="overflow-x-auto">
            <Table className="text-sm">
              <TableHeader className="border-y bg-gray-50 text-gray-600">
                <TableRow>
                  {['User', 'Platform role', 'Account status', 'Created'].map(
                    (heading) => (
                      <TableCell
                        key={heading}
                        isHeader
                        scope="col"
                        className={tableCell}
                      >
                        {heading}
                      </TableCell>
                    ),
                  )}
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-gray-200">
                {users.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell className={tableCell}>
                      <Link
                        href={usersHref(`${usersPath}/${user.id}`, query)}
                        prefetch={false}
                        className="font-medium text-brand-600 hover:underline"
                      >
                        {user.name}
                      </Link>
                      <p className="text-gray-600">{user.email}</p>
                    </TableCell>
                    <TableCell className={tableCell}>
                      {roleLabel(user.role)}
                    </TableCell>
                    <TableCell className={tableCell}>
                      {isBanned(user, now) ? (
                        <p className="text-red-700">Banned</p>
                      ) : (
                        <p>
                          {user.isActive === false ? 'Deactivated' : 'Active'}
                        </p>
                      )}
                    </TableCell>
                    <TableCell className={tableCell}>
                      <time dateTime={user.createdAt}>
                        {userDate(user.createdAt)}
                      </time>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <p className="border-t border-gray-200 p-4 text-sm text-gray-600">
            No users found on this page.
          </p>
        )}
        <nav
          aria-label="User pages"
          className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 p-4"
        >
          <p className="text-sm text-gray-600">
            {users.length
              ? `${query.offset + 1}–${query.offset + users.length} of ${total} users`
              : `${total} users`}
          </p>
          <div className="flex gap-2">
            {query.offset > 0 && (
              <Link
                href={usersHref(usersPath, {
                  ...query,
                  offset: Math.max(0, query.offset - pageSize),
                })}
                prefetch={false}
                className={buttonVariants({ variant: 'outline' })}
              >
                Previous
              </Link>
            )}
            {query.offset + users.length < total && users.length > 0 && (
              <Link
                href={usersHref(usersPath, {
                  ...query,
                  offset: query.offset + pageSize,
                })}
                prefetch={false}
                className={buttonVariants({ variant: 'outline' })}
              >
                Next
              </Link>
            )}
          </div>
        </nav>
      </section>
    </DashboardShell>
  );
}
