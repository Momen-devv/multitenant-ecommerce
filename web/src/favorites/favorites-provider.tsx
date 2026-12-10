'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { api } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';

const endpoint = '/api/v1/users/me/favorites';
const itemEndpoint = '/api/v1/users/me/favorites/{productId}';
type Favorites = components['schemas']['FavoritesDto'];

type FavoritesContextValue = {
  signedIn: boolean;
  favorites: Favorites | undefined;
  failed: boolean;
  reload: () => void;
  save: (productId: string, saved: boolean) => Promise<void>;
};

const FavoritesContext = createContext<FavoritesContextValue | null>(null);

export function FavoritesProvider({
  signedIn,
  children,
}: {
  signedIn: boolean;
  children: ReactNode;
}) {
  const [favorites, setFavorites] = useState<Favorites>();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!signedIn) return;
    const controller = new AbortController();
    void api
      .request(endpoint, 'get', { signal: controller.signal })
      .then(({ body }) => {
        if (!body.data) throw new Error('Missing Favorites');
        if (!controller.signal.aborted) setFavorites(body.data);
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [signedIn, attempt]);

  const reload = useCallback(() => {
    setFailed(false);
    setAttempt((value) => value + 1);
  }, []);

  const save = useCallback(async (productId: string, saved: boolean) => {
    if (saved) {
      const { body } = await api.request(itemEndpoint, 'put', {
        params: { productId },
      });
      const item = body.data;
      if (!item) throw new Error('Missing favorite');
      setFavorites((current) =>
        current && !current.items.some((entry) => entry.productId === productId)
          ? { ...current, items: [item, ...current.items] }
          : current,
      );
      return;
    }
    await api.request(itemEndpoint, 'delete', { params: { productId } });
    setFavorites(
      (current) =>
        current && {
          ...current,
          items: current.items.filter((item) => item.productId !== productId),
        },
    );
  }, []);

  return (
    <FavoritesContext.Provider
      value={{ signedIn, favorites, failed, reload, save }}
    >
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const state = useContext(FavoritesContext);
  if (!state) throw new Error('FavoritesProvider is required');
  return state;
}
