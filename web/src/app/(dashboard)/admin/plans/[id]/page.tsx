import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { DashboardShell } from '@/dashboard/shell';
import { buttonVariants } from '@/dashboard/ui/button';
import { ApiError } from '@/lib/api/client';
import { getServerApi } from '@/lib/api/server';
import { PlanControls } from '@/platform-plans/plan-controls';
import { PlanForm } from '@/platform-plans/plan-form';
import {
  readPlatformPlans,
  requirePlatformPlansAccess,
} from '@/platform-plans/server';

export const metadata: Metadata = { title: 'Plan details' };

export default async function PlanPage({
  params,
  searchParams,
}: PageProps<'/admin/plans/[id]'>) {
  const { id } = await params;
  const access = await requirePlatformPlansAccess(
    `/admin/plans/${id}`,
    searchParams,
  );
  const api = await getServerApi();
  const plan = await readPlatformPlans(async () => {
    try {
      const { body } = await api.request('/api/v1/platform/plans/{id}', 'get', {
        params: { id },
      });
      return body.data;
    } catch (error) {
      if (error instanceof ApiError && error.status === 400) notFound();
      throw error;
    }
  });

  return (
    <DashboardShell access={access}>
      <div className="max-w-4xl space-y-6">
        <header className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="break-words text-2xl font-semibold">{plan.name}</h1>
            <p className="mt-1 text-sm text-gray-600">{plan.code}</p>
          </div>
          <Link
            href="/admin/plans"
            prefetch={false}
            className={buttonVariants({ variant: 'outline' })}
          >
            All plans
          </Link>
        </header>
        <PlanControls plan={plan} />
        <PlanForm plan={plan} />
      </div>
    </DashboardShell>
  );
}
