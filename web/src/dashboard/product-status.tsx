import type { ManagedProduct } from '@/lib/api/contracts';
import { cn } from '@/lib/utils';

export function ProductStatus({
  status,
}: {
  status: ManagedProduct['status'];
}) {
  return (
    <span
      className={cn(
        'rounded-full px-2.5 py-1 text-xs font-medium capitalize',
        status === 'published'
          ? 'bg-success-50 text-success-700'
          : 'bg-gray-100 text-gray-700',
      )}
    >
      {status}
    </span>
  );
}
