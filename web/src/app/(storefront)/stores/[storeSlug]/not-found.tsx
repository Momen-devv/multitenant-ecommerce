import Link from 'next/link';

export default function StorefrontNotFound() {
  return (
    <div className="mx-auto max-w-[1440px] space-y-4 px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight">
        Storefront page unavailable
      </h1>
      <p className="text-muted-foreground">
        This store, category, or product could not be found.
      </p>
      <Link href="/" className="inline-block text-sm font-medium underline">
        Back to the marketplace
      </Link>
    </div>
  );
}
