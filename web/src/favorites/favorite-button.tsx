'use client';

import { Heart } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { ApiError } from '@/lib/api/client';
import { authHref } from '@/lib/auth/navigation';
import { cn } from '@/lib/utils';
import { playConfirmation } from '@/storefront/confirmation-animation';
import { useFavorites } from './favorites-provider';

export function FavoriteButton({
  productId,
  name,
  iconOnly = false,
  removeOnly = false,
}: {
  productId: string;
  name: string;
  iconOnly?: boolean;
  removeOnly?: boolean;
}) {
  const { signedIn, favorites, failed, save } = useFavorites();
  const saved =
    favorites?.items.some((item) => item.productId === productId) ?? false;
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const pathname = usePathname();
  const router = useRouter();
  const returnTo = () =>
    authHref('/sign-in', pathname + window.location.search);
  const label = removeOnly ? 'Remove from favorites' : 'Favorite';

  async function toggle(button: HTMLButtonElement) {
    setPending(true);
    setError('');
    try {
      await save(productId, !saved);
      if (!removeOnly) playConfirmation(button);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        router.push(returnTo());
      } else {
        setError(
          error instanceof ApiError && error.code === 'FAVORITES_LIMIT_REACHED'
            ? error.message
            : 'Could not update favorites. Try again.',
        );
      }
    } finally {
      setPending(false);
    }
  }

  const style = cn(
    'inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-md border bg-background px-3 text-sm font-medium hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-60',
    iconOnly && 'size-10 rounded-full px-0 shadow-sm',
  );
  const icon = (
    <Heart
      aria-hidden="true"
      className={cn('size-4', saved && 'fill-current text-red-600')}
    />
  );

  return (
    <div className="relative">
      {!signedIn || failed ? (
        <Link
          href={signedIn ? '/favorites' : authHref('/sign-in', pathname)}
          onClick={
            signedIn
              ? undefined
              : (event) => {
                  if (
                    event.metaKey ||
                    event.ctrlKey ||
                    event.shiftKey ||
                    event.altKey
                  )
                    return;
                  event.preventDefault();
                  router.push(returnTo());
                }
          }
          prefetch={false}
          className={style}
          aria-label={
            signedIn ? 'Open favorites' : `Sign in to favorite ${name}`
          }
          title={signedIn ? 'Open favorites' : 'Sign in to save favorites'}
        >
          {icon}
          {!iconOnly && (signedIn ? 'Open favorites' : 'Sign in to favorite')}
        </Link>
      ) : (
        <button
          type="button"
          className={style}
          aria-pressed={removeOnly ? undefined : saved}
          aria-label={`${label} ${name}`}
          title={saved ? 'Remove from favorites' : 'Add to favorites'}
          disabled={!favorites || pending}
          onClick={(event) => void toggle(event.currentTarget)}
        >
          {icon}
          {!iconOnly &&
            (removeOnly ? 'Remove' : saved ? 'Favorited' : 'Favorite')}
        </button>
      )}
      {error && (
        <p
          role="alert"
          className={cn(
            'mt-2 text-sm text-destructive',
            iconOnly &&
              'absolute right-0 z-10 w-40 max-w-[calc(100vw-2rem)] rounded-md border bg-background p-2 shadow-md',
          )}
        >
          {error}
        </p>
      )}
    </div>
  );
}
