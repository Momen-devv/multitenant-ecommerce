import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { AnalysisScreen } from '@/analysis/analysis-screen';
import { analysisAdminHomeEnabled, analysisEnabled } from '@/analysis/flags';
import { DashboardPreview } from '@/dashboard/preview';
import { DashboardShell } from '@/dashboard/shell';
import { requireDashboardAccess } from '@/lib/auth/dashboard-access';

export const metadata: Metadata = { title: 'Platform admin' };

export default async function AdminPage({ searchParams }: PageProps<'/admin'>) {
  const access = await requireDashboardAccess('/admin', searchParams);
  if (!access.isSuperAdmin) notFound();
  if (analysisAdminHomeEnabled()) redirect('/admin/analysis');

  return (
    <DashboardShell access={access}>
      <DashboardPreview
        title="Platform admin"
        tableTitle="Stores"
        itemLabel="Store"
        rows={[
          { name: 'Cedar Goods', status: 'Active' },
          { name: 'North Studio', status: 'Pending' },
        ]}
      />
      {analysisEnabled('admin') && (
        <AnalysisScreen
          key={access.sessionId}
          view={{ scope: 'admin', tab: 'overview' }}
          filters={{}}
          adminZone={process.env.ANALYSIS_REPORTING_ZONE ?? 'UTC'}
          summary
        />
      )}
    </DashboardShell>
  );
}
