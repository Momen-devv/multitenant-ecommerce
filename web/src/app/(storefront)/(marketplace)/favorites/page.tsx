import type { Metadata } from 'next';
import { FavoritesView } from '@/favorites/favorites-view';

export const metadata: Metadata = { title: 'Favorites' };

export default function FavoritesPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6 sm:py-12">
      <h1 className="text-3xl font-bold tracking-tight">Favorites</h1>
      <FavoritesView />
    </div>
  );
}
