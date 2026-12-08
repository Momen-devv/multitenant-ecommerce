import type { Metadata } from 'next';
import Link from 'next/link';
import { InvitationActions } from '@/dashboard/invitation-actions';
import { SettingsCard } from '@/dashboard/settings-card';
import { DashboardShell } from '@/dashboard/shell';
import {
  formatInvitationExpiry,
  invitationExpired,
  staffRoleLabel,
} from '@/dashboard/store-invitation-display';
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from '@/dashboard/ui/table';
import { ApiError } from '@/lib/api/client';
import { getServerApi } from '@/lib/api/server';
import { requireDashboardAccess } from '@/lib/auth/dashboard-access';

const pathname = '/account/invitations';
const cell = 'px-4 py-3 text-left';

export const metadata: Metadata = { title: 'Store invitations' };

export default async function InvitationsPage({
  searchParams,
}: PageProps<typeof pathname>) {
  const access = await requireDashboardAccess(pathname, searchParams);
  const { invitationId } = await searchParams;
  const selectedId =
    typeof invitationId === 'string' ? invitationId : undefined;
  const { inbox, detail } = await loadInvitations(selectedId);
  const now = Date.now();
  const selected = inbox.data?.find(({ id }) => id === selectedId);
  const expired = selected && invitationExpired(selected, now);

  return (
    <DashboardShell access={access}>
      <h1 className="text-2xl font-semibold">Store invitations</h1>
      {selectedId && (
        <SettingsCard labelledBy="invitation-detail" className="mt-6">
          <h2 id="invitation-detail" className="text-lg font-semibold">
            {detail?.data?.organizationName ??
              selected?.organizationName ??
              'Invitation details'}
          </h2>
          {detail?.data && !expired ? (
            <>
              <dl className="mt-3 grid gap-x-4 gap-y-2 text-sm sm:grid-cols-[auto_1fr]">
                <dt className="font-medium">Invited by</dt>
                <dd className="break-all">{detail.data.inviterEmail}</dd>
                <dt className="font-medium">Role</dt>
                <dd>{staffRoleLabel(detail.data.role)}</dd>
                <dt className="font-medium">Expires</dt>
                <dd>
                  <time dateTime={detail.data.expiresAt}>
                    {formatInvitationExpiry(detail.data.expiresAt)}
                  </time>
                </dd>
              </dl>
              <InvitationActions
                key={selectedId}
                invitationId={selectedId}
                expiresAt={detail.data.expiresAt}
              />
            </>
          ) : (
            <p role="status" className="mt-2 text-sm text-gray-600">
              {expired
                ? 'This invitation has expired.'
                : (detail?.error ?? 'This invitation is unavailable.')}
            </p>
          )}
          <Link
            href={pathname}
            scroll={false}
            className="mt-4 inline-block text-sm text-brand-600 hover:underline"
          >
            Close details
          </Link>
        </SettingsCard>
      )}

      <SettingsCard labelledBy="received-invitations" className="mt-6">
        <h2 id="received-invitations" className="text-lg font-semibold">
          Received invitations
        </h2>
        {inbox.data?.length ? (
          <div className="mt-4 overflow-x-auto">
            <Table className="text-sm">
              <TableHeader className="border-y bg-gray-50 text-gray-600">
                <TableRow>
                  {['Store', 'Role', 'Expires', 'Status', 'Details'].map(
                    (heading) => (
                      <TableCell
                        key={heading}
                        isHeader
                        scope="col"
                        className={cell}
                      >
                        {heading}
                      </TableCell>
                    ),
                  )}
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-gray-200">
                {inbox.data.map((invitation) => (
                  <TableRow key={invitation.id}>
                    <TableCell className={`${cell} font-medium`}>
                      {invitation.organizationName ?? 'Store invitation'}
                    </TableCell>
                    <TableCell className={cell}>
                      {staffRoleLabel(invitation.role)}
                    </TableCell>
                    <TableCell className={cell}>
                      <time dateTime={invitation.expiresAt}>
                        {formatInvitationExpiry(invitation.expiresAt)}
                      </time>
                    </TableCell>
                    <TableCell className={cell}>
                      {invitationExpired(invitation, now)
                        ? 'Expired'
                        : 'Pending'}
                    </TableCell>
                    <TableCell className={cell}>
                      <Link
                        href={{
                          pathname,
                          query: { invitationId: invitation.id },
                        }}
                        aria-current={
                          invitation.id === selectedId ? 'true' : undefined
                        }
                        className="text-brand-600 hover:underline"
                      >
                        View invitation
                        <span className="sr-only">
                          {' '}
                          from {invitation.organizationName ?? 'the Store'}
                        </span>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <p role="status" className="mt-2 text-sm text-gray-600">
            {inbox.error ?? 'You have no pending Store invitations.'}
          </p>
        )}
      </SettingsCard>
    </DashboardShell>
  );
}

async function loadInvitations(invitationId?: string) {
  const api = await getServerApi();
  const [inbox, detail] = await Promise.all([
    invitationResult(api.request('/api/v1/stores/invitations', 'get')),
    invitationId && !['.', '..'].includes(invitationId)
      ? invitationResult(
          api.request('/api/v1/stores/invitations/{invitationId}', 'get', {
            params: { invitationId },
          }),
        )
      : null,
  ]);
  return { inbox, detail };
}

async function invitationResult<T>(request: Promise<{ body: { data: T } }>) {
  try {
    return { data: (await request).body.data };
  } catch (error) {
    if (
      error instanceof ApiError &&
      [400, 401, 403, 404].includes(error.status)
    ) {
      return { error: error.message };
    }
    throw error;
  }
}
