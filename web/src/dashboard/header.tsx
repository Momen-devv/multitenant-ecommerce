'use client';

import { Popover } from '@base-ui/react/popover';
import Link from 'next/link';
import { ChevronDown, Shield, Store } from 'lucide-react';
import { SignOutButton } from '@/auth/sign-out-button';
import type { components } from '@/lib/api/schema';
import { NotificationDropdown } from '@/notifications/dropdown';
import { storeHref } from '@/storefront/product-display';
import { MenuTwoIcon } from './icons/menu-two';
import { StorePicker } from './store-picker';
import { Button } from './ui/button';
import { useSidebar } from './ui/sidebar';

export function AppHeader({
  store,
  myStores,
  storefrontSlug,
  isSuperAdmin,
}: {
  store?: components['schemas']['StoreAccessResponseDto'] | null;
  myStores?: components['schemas']['MyStoreResponseDto'][] | null;
  storefrontSlug?: string;
  isSuperAdmin: boolean;
}) {
  const { isMobile, openMobile, open, toggleSidebar } = useSidebar();
  let storeControl = (
    <span className="block truncate text-sm font-semibold text-gray-800 xl:hidden">
      Workspaces
    </span>
  );
  if (store && myStores && myStores.length > 1) {
    storeControl = (
      <Popover.Root>
        <Popover.Trigger className="flex min-h-10 max-w-full items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-gray-800 hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-brand-500">
          <span className="truncate">{store.storeName}</span>
          <ChevronDown aria-hidden="true" className="size-4 shrink-0" />
          <span className="sr-only">Switch store</span>
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Positioner align="start" sideOffset={8} className="z-60">
            <Popover.Popup className="w-[min(20rem,calc(100vw-1.5rem))] rounded-xl border border-gray-200 bg-white p-3 font-outfit text-gray-900 shadow-lg">
              <Popover.Title className="mb-2 text-sm font-semibold">
                My Stores
              </Popover.Title>
              <StorePicker
                stores={myStores}
                activeOrganizationId={store.organizationId}
              />
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
    );
  } else if (store) {
    storeControl = (
      <Link
        href="/manage"
        className="block truncate px-2 text-sm font-semibold text-gray-800 hover:text-brand-600"
      >
        {store.storeName}
      </Link>
    );
  }

  return (
    <header className="sticky top-0 z-50 flex w-full shrink-0 border-b border-border bg-background">
      <div className="flex w-full items-center justify-between gap-2 px-3 py-3 sm:gap-4 xl:px-6 xl:py-4">
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="text-gray-500 lg:size-11"
          onClick={toggleSidebar}
          aria-label="Toggle dashboard navigation"
          aria-expanded={isMobile ? openMobile : open}
        >
          <MenuTwoIcon aria-hidden="true" className="size-auto!" />
        </Button>
        <div className="mr-auto min-w-0">{storeControl}</div>
        <div className="flex max-w-[65%] flex-wrap items-center justify-end gap-2 sm:max-w-none sm:gap-3">
          {storefrontSlug && (
            <Link
              href={storeHref(storefrontSlug)}
              prefetch={false}
              className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-lg px-2 text-sm font-medium whitespace-nowrap hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <Store aria-hidden="true" className="size-4" />
              My Store
            </Link>
          )}
          {isSuperAdmin && (
            <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground">
              <Shield aria-hidden="true" className="size-3.5" />
              Super Admin
            </span>
          )}
          <NotificationDropdown />
          <SignOutButton />
        </div>
      </div>
    </header>
  );
}
