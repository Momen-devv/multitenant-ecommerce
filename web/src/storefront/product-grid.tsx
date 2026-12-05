import type { components } from '@/lib/api/schema';
import { ProductCard } from './product-card';

type Product = components['schemas']['PublicProductListItemResponseDto'] & {
  storeSlug: string;
  storeName?: string;
};

export function ProductGrid({
  products,
  headingLevel = 'h2',
}: {
  products: Product[];
  headingLevel?: 'h2' | 'h3';
}) {
  return (
    <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 text-foreground sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
      {products.map((product) => (
        <li key={product.id}>
          <ProductCard
            product={product}
            storeSlug={product.storeSlug}
            storeName={product.storeName}
            headingLevel={headingLevel}
          />
        </li>
      ))}
    </ul>
  );
}
