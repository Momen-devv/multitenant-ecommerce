import { notFound, redirect } from 'next/navigation';
import { DashboardShell } from '@/dashboard/shell';
import { requireDashboardAccess } from '@/lib/auth/dashboard-access';
import { AnalysisScreen } from './analysis-screen';
import { analysisEnabled, ownerAnalysisEnabled } from './flags';
import { reportFilters, type AnalysisView } from './navigation';

export async function AnalysisPage({
  view,
  searchParams,
}: {
  view: AnalysisView;
  searchParams: Parameters<typeof requireDashboardAccess>[1];
}) {
  if (!analysisEnabled(view.scope)) notFound();
  const path =
    view.scope === 'admin'
      ? view.tab === 'overview'
        ? '/admin/analysis'
        : (`/admin/analysis/${view.tab}` as const)
      : view.tab === 'overview'
        ? '/manage/analysis'
        : (`/manage/analysis/${view.tab}` as const);
  const access = await requireDashboardAccess(path, searchParams);
  if (view.scope === 'admin' && !access.isSuperAdmin) notFound();
  if (
    view.scope === 'owner' &&
    (!access.store || !access.canManageStoreProfile)
  )
    redirect('/manage');
  if (view.scope === 'owner' && !ownerAnalysisEnabled(access.store?.storeId))
    notFound();
  const owner =
    view.scope === 'owner' && access.store
      ? {
          id: access.store.storeId,
          name: access.store.storeName,
          canViewProducts: access.canViewProducts,
        }
      : undefined;
  const query = await searchParams;
  const filters = reportFilters(query);

  return (
    <DashboardShell access={access}>
      <AnalysisScreen
        key={JSON.stringify([access.sessionId, view, owner?.id, query])}
        view={view}
        filters={filters}
        owner={owner}
        adminZone={process.env.ANALYSIS_REPORTING_ZONE ?? 'UTC'}
      />
    </DashboardShell>
  );
}
