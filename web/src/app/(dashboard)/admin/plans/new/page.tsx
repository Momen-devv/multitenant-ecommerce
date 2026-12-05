import type { Metadata } from 'next';
import { DashboardShell } from '@/dashboard/shell';
import { PlanForm } from '@/platform-plans/plan-form';
import { requirePlatformPlansAccess } from '@/platform-plans/server';

export const metadata: Metadata = { title: 'Create plan' };

export default async function NewPlanPage({
  searchParams,
}: PageProps<'/admin/plans/new'>) {
  const access = await requirePlatformPlansAccess(
    '/admin/plans/new',
    searchParams,
  );
  return (
    <DashboardShell access={access}>
      <div className="max-w-4xl space-y-6">
        <h1 className="text-2xl font-semibold">Create plan</h1>
        <PlanForm />
      </div>
    </DashboardShell>
  );
}
