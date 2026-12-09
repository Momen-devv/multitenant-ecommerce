import 'server-only';

import { ApiError } from '@/lib/api/client';
import { getServerApi } from '@/lib/api/server';
import type { DashboardPath } from '@/lib/navigation';
import { requireSession } from './require-session';
import { hasRole } from './roles';

export async function requireDashboardAccess(
  pathname:
    | DashboardPath
    | '/admin'
    | '/account/notifications/preferences'
    | `/account/orders/${string}`
    | `/admin/users/${string}`
    | `/admin/stores/${string}`
    | `/admin/plans/${string}`
    | `/admin/analysis/${string}`
    | `/manage/analysis/${string}`
    | `/manage/orders/${string}`
    | `/manage/products/${string}`,
  searchParams: Parameters<typeof requireSession>[1],
) {
  const { session, user } = await requireSession(pathname, searchParams);
  const isStoreManagement =
    pathname === '/manage' || pathname.startsWith('/manage/');
  const [store, connectedStores] = await Promise.all([
    getStoreAccess(session.activeOrganizationId),
    isStoreManagement || session.activeOrganizationId
      ? getMyStores()
      : undefined,
  ]);
  const storefront =
    store?.status === 'active'
      ? connectedStores?.find(
          ({ organizationId, storeId, status }) =>
            organizationId === store.organizationId &&
            storeId === store.storeId &&
            status === 'active',
        )
      : undefined;
  const isStoreOwner = hasRole(store?.membershipRole, 'owner');
  const isStoreManager = hasRole(store?.membershipRole, 'manager');
  const canViewStoreTeam =
    isStoreOwner || isStoreManager || hasRole(store?.membershipRole, 'support');
  const ownsActiveStore = isStoreOwner && store?.status === 'active';

  return {
    userId: user.id,
    sessionId: session.id,
    isSuperAdmin: hasRole(user.role, 'platformSuperAdmin'),
    store,
    myStores: isStoreManagement ? connectedStores : undefined,
    storefrontSlug: storefront?.slug,
    canManageStoreProfile: isStoreOwner,
    canViewCheckoutSettings: isStoreOwner || isStoreManager,
    canEditCheckoutSettings: isStoreOwner,
    canViewPaymentSettings: isStoreOwner || isStoreManager,
    canManagePayments: isStoreOwner,
    canViewStoreTeam,
    canManageStoreInvitations: isStoreOwner || isStoreManager,
    canChangeStoreStaffRoles: isStoreOwner,
    canViewProducts: ownsActiveStore,
    canModerateComments: canModerateStoreComments(store),
    canViewStoreOrders: canViewStoreTeam,
    canManageCategories: ownsActiveStore,
    canManageCoupons: isStoreOwner,
  };
}

async function getMyStores() {
  const api = await getServerApi();
  try {
    const { body } = await api.request(
      '/api/v1/stores/organization/mine',
      'get',
    );
    return body.data?.items ?? null;
  } catch {
    return null;
  }
}

export async function getStoreAccess(
  organizationId: string | null | undefined,
) {
  if (!organizationId) return null;

  const api = await getServerApi();
  try {
    const { body } = await api.request('/api/v1/stores/me/access', 'get');
    return body.data?.organizationId === organizationId ? body.data : null;
  } catch (error) {
    if (error instanceof ApiError && [401, 403, 404].includes(error.status)) {
      return null;
    }
    throw error;
  }
}

export function canModerateStoreComments(
  store: Awaited<ReturnType<typeof getStoreAccess>>,
) {
  return (
    store?.status === 'active' &&
    (hasRole(store.membershipRole, 'owner') ||
      hasRole(store.membershipRole, 'manager'))
  );
}

export type DashboardAccess = Awaited<
  ReturnType<typeof requireDashboardAccess>
>;
