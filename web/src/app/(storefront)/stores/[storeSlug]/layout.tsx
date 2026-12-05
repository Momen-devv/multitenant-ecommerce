import { getStorefront } from '@/storefront/storefront-profile';
import { StorefrontShell } from '@/storefront/storefront-shell';

export default async function StoreLayout({
  children,
  params,
}: LayoutProps<'/stores/[storeSlug]'>) {
  const { storeSlug } = await params;
  const store = await getStorefront(storeSlug);

  return (
    <StorefrontShell
      store={{ slug: storeSlug, name: store.name, logo: store.logo }}
    >
      {children}
    </StorefrontShell>
  );
}
