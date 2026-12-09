import type { ReactNode } from 'react';
import { analysisEnabled, ownerAnalysisEnabled } from '@/analysis/flags';
import type { DashboardAccess } from '@/lib/auth/dashboard-access';
import { dashboardLinks } from '@/lib/navigation';
import { NotificationFeed } from '@/notifications/feed';
import { AppHeader } from './header';
import { AppSidebar } from './sidebar';
import { DashboardAssistantAccess } from './assistant-launcher';
import { SidebarInset, SidebarProvider } from './ui/sidebar';

export function DashboardShell({
  access,
  children,
}: {
  access: DashboardAccess;
  children: ReactNode;
}) {
  const { store, myStores } = access;
  const visible = {
    '/account': true,
    '/account/profile': true,
    '/account/security': true,
    '/account/addresses': true,
    '/account/orders': true,
    '/account/checkouts': true,
    '/account/invitations': true,
    '/account/notifications': true,
    '/manage': true,
    '/manage/analysis':
      access.canManageStoreProfile && ownerAnalysisEnabled(store?.storeId),
    '/manage/billing': access.canManageStoreProfile,
    '/manage/orders': access.canViewStoreOrders,
    '/manage/products': access.canViewProducts,
    '/manage/categories': access.canManageCategories,
    '/manage/coupons': access.canManageCoupons,
    '/manage/team': access.canViewStoreTeam,
    '/manage/assistant': access.canManageStoreProfile,
    '/manage/settings/store': access.canManageStoreProfile,
    '/manage/settings/checkout': access.canViewCheckoutSettings,
    '/manage/settings/payments': access.canViewPaymentSettings,
    '/admin/analysis': access.isSuperAdmin && analysisEnabled('admin'),
    '/admin/users': access.isSuperAdmin,
    '/admin/stores': access.isSuperAdmin,
    '/admin/audit': access.isSuperAdmin,
    '/admin/plans': access.isSuperAdmin,
    '/admin/catalog': access.isSuperAdmin,
    '/admin/assistant': access.isSuperAdmin,
  };
  const links = dashboardLinks
    .filter(({ href }) => visible[href])
    .map((link) =>
      link.href === '/manage/analysis' && visible['/admin/analysis']
        ? { ...link, name: 'Store Analyses' }
        : link,
    );

  return (
    <NotificationFeed
      key={JSON.stringify([access.userId, access.sessionId])}
      userId={access.userId}
      sessionId={access.sessionId}
    >
      <SidebarProvider className="dashboard storefront-theme bg-neutral-50 font-outfit">
        <AppSidebar
          links={links}
          sessionId={access.sessionId}
        />
        <SidebarInset>
          <AppHeader
            store={myStores === undefined ? undefined : store}
            myStores={myStores}
            storefrontSlug={access.storefrontSlug}
            isSuperAdmin={access.isSuperAdmin}
          />
          <main
            key={access.store?.organizationId}
            className="mx-auto w-full max-w-(--breakpoint-2xl) p-4 md:p-6"
          >
            {children}
          </main>
        </SidebarInset>
        <DashboardAssistantAccess
          sessionId={access.sessionId}
          store={
            store && access.canManageStoreProfile
              ? { storeId: store.storeId, storeName: store.storeName }
              : undefined
          }
          isSuperAdmin={access.isSuperAdmin}
        />
      </SidebarProvider>
    </NotificationFeed>
  );
}
