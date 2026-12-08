import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function SettingsCard({
  children,
  labelledBy,
  className,
}: {
  children: ReactNode;
  labelledBy: string;
  className?: string;
}) {
  return (
    <section
      aria-labelledby={labelledBy}
      className={cn(
        'rounded-2xl border border-gray-200 bg-white p-4 sm:p-6',
        className,
      )}
    >
      {children}
    </section>
  );
}
