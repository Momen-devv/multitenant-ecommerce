'use client';

import { Button } from '@/storefront/ui/button';

export default function StorefrontError({ retry }: { retry: () => void }) {
  return (
    <div className="mx-auto max-w-[1440px] space-y-4 px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight">
        Could not load this storefront page
      </h1>
      <p role="alert" className="text-muted-foreground">
        Please try again in a moment.
      </p>
      <Button variant="outline" onClick={retry}>
        Try again
      </Button>
    </div>
  );
}
