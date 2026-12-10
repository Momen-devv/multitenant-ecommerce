'use client';

import { Menu } from '@base-ui/react/menu';
import {
  ChevronDown,
  Heart,
  Menu as MenuIcon,
  Search,
  ShoppingCart,
  User,
  X,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { useAuthSubmission } from '@/auth/use-auth-submission';
import { useCartCount } from '@/cart/cart-count';
import { useFavorites } from '@/favorites/favorites-provider';
import { api, getSessionChangeChannel } from '@/lib/api/client';
import { authHref } from '@/lib/auth/navigation';
import { accountProfilePath } from '@/lib/navigation';
import { playConfirmation } from './confirmation-animation';
import { storeHref } from './product-display';
import { SearchForm } from './search-form';
import { StoreLogo } from './store-logo';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from './ui/sheet';

const sellerLinks = [
  { name: 'Pricing', href: '/pricing' },
  { name: 'Store management', href: '/manage' },
];

const iconButton =
  'inline-flex size-10 shrink-0 items-center justify-center rounded-md hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 sm:size-11';
const menuItem =
  'flex min-h-10 w-full items-center rounded-md px-3 text-left text-sm outline-none data-highlighted:bg-accent disabled:opacity-60';

type Shopper = { name: string; image?: string | null };
export type StoreBrand = { slug: string; name: string; logo: string | null };

export function Header({
  user,
  store,
}: {
  user?: Shopper;
  store?: StoreBrand;
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchToggle = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  const { count } = useCartCount();
  const { favorites } = useFavorites();
  const favoriteCount = favorites?.items.length;
  const home = store ? storeHref(store.slug) : '/';

  function closeSearch() {
    setSearchOpen(false);
    searchToggle.current?.focus();
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-white/95 backdrop-blur">
      <div className="mx-auto flex min-h-16 max-w-[1440px] items-center gap-1 px-3 sm:gap-3 sm:px-6 lg:gap-6 lg:px-8">
        {!store && (
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger
              aria-label="Open menu"
              className={`${iconButton} lg:hidden`}
            >
              <MenuIcon aria-hidden="true" className="size-5" />
            </SheetTrigger>
            <SheetContent
              side="left"
              portalClassName="storefront-theme"
              className="w-full gap-0 sm:w-80"
            >
              <SheetTitle className="px-6 pt-5 pb-2">Navigation</SheetTitle>
              <nav
                aria-label="Storefront"
                className="flex flex-col overflow-y-auto px-6 pb-8"
              >
                <Link
                  href="/stores"
                  className="py-3 text-sm font-medium hover:underline"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Browse stores
                </Link>
                <p className="mt-4 border-t pt-4 text-sm text-muted-foreground">
                  For sellers
                </p>
                {sellerLinks.map(({ name, href }) => (
                  <Link
                    key={href}
                    href={href}
                    className="py-3 text-sm font-medium hover:underline"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {name}
                  </Link>
                ))}
              </nav>
            </SheetContent>
          </Sheet>
        )}

        <Link
          href={home}
          className={
            store
              ? 'mr-auto flex min-w-0 items-center gap-2.5 py-2 text-lg font-semibold tracking-tight sm:text-xl'
              : 'mr-auto text-lg font-semibold tracking-tight sm:text-xl lg:mr-0'
          }
        >
          {store ? (
            <>
              <StoreLogo name={store.name} logo={store.logo} />
              <span className="truncate">{store.name}</span>
            </>
          ) : (
            'Marketplace'
          )}
        </Link>

        {store ? (
          <nav
            aria-label={`${store.name} navigation`}
            className="hidden shrink-0 sm:block"
          >
            <Link
              href={home}
              aria-current={pathname === home ? 'page' : undefined}
              className="rounded-md px-2 py-3 text-sm font-medium hover:bg-accent aria-[current=page]:underline"
            >
              All products
            </Link>
          </nav>
        ) : (
          <>
            <nav aria-label="Marketplace" className="hidden shrink-0 lg:block">
              <Link
                href="/stores"
                aria-current={pathname === '/stores' ? 'page' : undefined}
                className="rounded-md px-2 py-3 text-sm font-medium hover:bg-accent aria-[current=page]:underline"
              >
                Browse stores
              </Link>
            </nav>

            <div className="hidden min-w-0 flex-1 lg:block">
              <div className="mx-auto max-w-lg">
                <NavigationSearch />
              </div>
            </div>
          </>
        )}

        <div className="flex shrink-0 items-center">
          {!store && (
            <Menu.Root>
              <Menu.Trigger className="mr-2 hidden h-11 items-center gap-1 rounded-md px-2 text-sm font-medium hover:bg-accent lg:inline-flex">
                For sellers{' '}
                <ChevronDown aria-hidden="true" className="size-4" />
              </Menu.Trigger>
              <HeaderMenu>
                {sellerLinks.map(({ name, href }) => (
                  <Menu.LinkItem
                    key={href}
                    render={<Link href={href} />}
                    className={menuItem}
                    closeOnClick
                  >
                    {name}
                  </Menu.LinkItem>
                ))}
              </HeaderMenu>
            </Menu.Root>
          )}

          {!store && (
            <button
              ref={searchToggle}
              type="button"
              aria-label={searchOpen ? 'Close search' : 'Open search'}
              aria-expanded={searchOpen}
              aria-controls="mobile-product-search"
              className={`${iconButton} lg:hidden`}
              onClick={() => setSearchOpen(!searchOpen)}
            >
              {searchOpen ? (
                <X aria-hidden="true" className="size-5" />
              ) : (
                <Search aria-hidden="true" className="size-5" />
              )}
            </button>
          )}
          <HeaderCountLink
            href="/favorites"
            label="Favorites"
            count={favoriteCount}
            countLabel={`${favoriteCount ?? 0} saved ${favoriteCount === 1 ? 'product' : 'products'}`}
            emptyLabel="No saved products"
            current={pathname === '/favorites'}
          >
            <Heart aria-hidden="true" className="size-5" />
          </HeaderCountLink>
          <HeaderCountLink
            href="/cart"
            label="Cart"
            count={count}
            countLabel={`${count} ${count === 1 ? 'item' : 'items'} in cart`}
            emptyLabel="Cart is empty"
          >
            <ShoppingCart aria-hidden="true" className="size-5" />
          </HeaderCountLink>
          {user ? (
            <AccountMenu user={user} home={home} />
          ) : (
            <Link
              href={authHref('/sign-in', pathname)}
              aria-label="Sign in"
              className={iconButton}
            >
              <User aria-hidden="true" className="size-5" />
            </Link>
          )}
        </div>
      </div>

      {!store && (
        <div
          id="mobile-product-search"
          hidden={!searchOpen}
          className="border-t px-3 py-3 sm:px-6 lg:hidden"
          onKeyDown={(event) => {
            if (event.key === 'Escape') closeSearch();
          }}
        >
          {searchOpen && <NavigationSearch autoFocus onSearch={closeSearch} />}
        </div>
      )}
    </header>
  );
}

function HeaderCountLink({
  href,
  label,
  count,
  countLabel,
  emptyLabel,
  current,
  children,
}: {
  href: string;
  label: string;
  count: number | undefined;
  countLabel: string;
  emptyLabel: string;
  current?: boolean;
  children: ReactNode;
}) {
  const link = useRef<HTMLAnchorElement>(null);
  const previousCount = useRef(count);

  useEffect(() => {
    if (
      previousCount.current !== undefined &&
      count !== undefined &&
      count !== previousCount.current
    ) {
      playConfirmation(link.current);
    }
    previousCount.current = count;
  }, [count]);

  return (
    <>
      <Link
        ref={link}
        href={href}
        aria-label={count ? `${label}, ${countLabel}` : label}
        aria-current={current ? 'page' : undefined}
        prefetch={false}
        className={`${iconButton} relative aria-[current=page]:bg-accent`}
      >
        {children}
        {!!count && (
          <span
            aria-hidden="true"
            className="absolute top-0 right-0 grid h-5 min-w-5 place-items-center rounded-full bg-foreground px-1 text-[10px] leading-none font-semibold text-background ring-2 ring-background"
          >
            {count > 99 ? '99+' : count}
          </span>
        )}
      </Link>
      <span role="status" className="sr-only">
        {count === undefined ? '' : count ? countLabel : emptyLabel}
      </span>
    </>
  );
}

type NavigationSearchProps = { autoFocus?: boolean; onSearch?: () => void };

function NavigationSearch(props: NavigationSearchProps) {
  return (
    <Suspense fallback={<SearchForm compact {...props} />}>
      <NavigationSearchForm {...props} />
    </Suspense>
  );
}

function NavigationSearchForm(props: NavigationSearchProps) {
  const pathname = usePathname();
  const params = useSearchParams();
  const query = pathname === '/search' ? (params.get('q') ?? '').trim() : '';

  return <SearchForm compact query={query} {...props} />;
}

function HeaderMenu({ children }: { children: React.ReactNode }) {
  return (
    <Menu.Portal>
      <Menu.Positioner align="end" sideOffset={8} className="z-[60]">
        <Menu.Popup className="storefront-theme min-w-44 max-w-64 rounded-lg border bg-background p-1.5 font-sans text-foreground shadow-lg outline-none">
          {children}
        </Menu.Popup>
      </Menu.Positioner>
    </Menu.Portal>
  );
}

function AccountMenu({ user, home }: { user: Shopper; home: string }) {
  const [failedImage, setFailedImage] = useState<string>();
  const { pending, error, submit } = useAuthSubmission();
  const initials = user.name
    .trim()
    .split(/\s+/u)
    .slice(0, 2)
    .map((part) => Array.from(part)[0])
    .join('')
    .toUpperCase();
  const photo = user.image && user.image !== failedImage ? user.image : null;

  function signOut() {
    void submit('sign-out', async () => {
      const { body } = await api.request('/api/v1/auth/sign-out', 'post');
      if (!body.success) throw new Error('Sign-out failed');
      getSessionChangeChannel()?.postMessage('changed');
      window.location.replace(home);
    });
  }

  return (
    <Menu.Root>
      <Menu.Trigger
        aria-label={user.name ? `Account for ${user.name}` : 'Account'}
        className={iconButton}
      >
        <span className="relative grid size-8 place-items-center overflow-hidden rounded-full bg-muted text-xs font-semibold">
          {photo ? (
            <Image
              src={photo}
              alt=""
              fill
              sizes="32px"
              unoptimized
              className="object-cover"
              onError={() => setFailedImage(photo)}
            />
          ) : (
            initials || <User aria-hidden="true" className="size-4" />
          )}
        </span>
      </Menu.Trigger>
      <HeaderMenu>
        {user.name && (
          <p className="truncate px-3 py-2 text-sm font-semibold">
            {user.name}
          </p>
        )}
        <Menu.LinkItem
          render={<Link href={accountProfilePath} />}
          className={menuItem}
          closeOnClick
        >
          My account
        </Menu.LinkItem>
        <Menu.LinkItem
          render={<Link href="/account/orders" />}
          className={menuItem}
          closeOnClick
        >
          Orders
        </Menu.LinkItem>
        <Menu.Separator className="my-1 border-t" />
        <Menu.Item
          className={menuItem}
          disabled={Boolean(pending)}
          closeOnClick={false}
          onClick={signOut}
        >
          {pending ? 'Signing out…' : 'Sign out'}
        </Menu.Item>
        {error && (
          <p role="alert" className="px-3 py-2 text-sm text-destructive">
            {error}
          </p>
        )}
      </HeaderMenu>
    </Menu.Root>
  );
}
