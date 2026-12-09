import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { AnalysisPage } from '@/analysis/analysis-page';
import { adminTabs } from '@/analysis/navigation';

export const metadata: Metadata = { title: 'Platform Analyses' };

export default async function Page({
  params,
  searchParams,
}: PageProps<'/admin/analysis/[[...report]]'>) {
  const { report = [] } = await params;
  const tab = adminTabs.find(({ id }) => id === (report[0] ?? 'overview'));
  if (!tab || report.length > 1 || report[0] === 'overview') notFound();
  return (
    <AnalysisPage
      view={{ scope: 'admin', tab: tab.id }}
      searchParams={searchParams}
    />
  );
}
