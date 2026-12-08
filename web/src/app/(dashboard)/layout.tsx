import '@fontsource-variable/inter';
import '@fontsource-variable/outfit';
import type { ReactNode } from 'react';
import { DashboardAssistantProvider } from '@/dashboard/assistant-launcher';

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return <DashboardAssistantProvider>{children}</DashboardAssistantProvider>;
}
