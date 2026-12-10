import { redirect } from 'next/navigation';

export default async function ProductsPage({
  searchParams,
}: PageProps<'/products'>) {
  const { category, values, offset } = await searchParams;
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries({ category, values, offset })) {
    if (typeof value === 'string' && value) params.set(key, value);
  }
  redirect(params.size ? `/search?${params}` : '/search');
}
