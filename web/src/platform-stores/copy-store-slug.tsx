'use client';

import { useState } from 'react';
import { Button } from '@/dashboard/ui/button';

export function CopyStoreSlug({ slug }: { slug: string }) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle');

  async function copySlug() {
    try {
      await navigator.clipboard.writeText(slug);
      setStatus('copied');
    } catch {
      setStatus('failed');
    }
  }

  return (
    <>
      <Button type="button" variant="ghost" size="xs" onClick={copySlug}>
        {status === 'copied' ? 'Copied' : 'Copy slug'}
      </Button>
      <span
        role="status"
        className={
          status === 'failed' ? 'basis-full text-xs text-red-700' : 'sr-only'
        }
      >
        {status === 'copied' && `Copied ${slug} to the clipboard.`}
        {status === 'failed' &&
          'Could not copy. Select and copy the slug manually.'}
      </span>
    </>
  );
}
