import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { AnalysisPage } from '@/analysis/analysis-page';
import { ownerTabs } from '@/analysis/navigation';

export const metadata: Metadata = { title: 'Store Analyses' };

export default async function Page({
  params,
  searchParams,
}: PageProps<'/manage/analysis/[[...report]]'>) {
  const { report = [] } = await params;
  const tab = ownerTabs.find(({ id }) => id === (report[0] ?? 'overview'));
  if (!tab || report.length > 1 || report[0] === 'overview') notFound();
  return (
    <AnalysisPage
      view={{ scope: 'owner', tab: tab.id }}
      searchParams={searchParams}
    />
  );
}
