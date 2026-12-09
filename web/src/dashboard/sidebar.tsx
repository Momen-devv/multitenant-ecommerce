'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback } from 'react';
import {
  Bell,
  Bot,
  ChartColumn,
  ClipboardList,
  CreditCard,
  Mail,
  MapPin,
  Package,
  ShoppingBag,
  Settings,
  Shield,
  Store,
  Tags,
  Ticket,
  User,
  Users,
} from 'lucide-react';
import type { DashboardPath } from '@/lib/navigation';
import { cn } from '@/lib/utils';
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  useSidebar,
} from './ui/sidebar';

const icons = {
  '/account': User,
  '/account/profile': User,
  '/account/security': Shield,
  '/account/addresses': MapPin,
  '/account/orders': Package,
  '/account/checkouts': ShoppingBag,
  '/account/invitations': Mail,
  '/account/notifications': Bell,
  '/manage': Store,
  '/manage/analysis': ChartColumn,
  '/manage/billing': CreditCard,
  '/manage/orders': Package,
  '/manage/products': Package,
  '/manage/categories': Tags,
  '/manage/coupons': Ticket,
  '/manage/team': Users,
  '/manage/assistant': Bot,
  '/manage/settings/store': Settings,
  '/manage/settings/checkout': CreditCard,
  '/manage/settings/payments': CreditCard,
  '/admin/analysis': ChartColumn,
  '/admin/users': Users,
  '/admin/stores': Store,
  '/admin/audit': ClipboardList,
  '/admin/plans': CreditCard,
  '/admin/catalog': Tags,
  '/admin/assistant': Bot,
};

// Dashboard pages mount separate sidebars during navigation.
let sidebarScroll: { sessionId: string; top: number } | undefined;

export function AppSidebar({
  links,
  sessionId,
}: {
  links: readonly { href: DashboardPath; name: string }[];
  sessionId: string;
}) {
  const { open, isMobile, isHovered, setOpenMobile } = useSidebar();
  const pathname = usePathname();
  const showContent = open || isHovered || isMobile;
  const restoreScroll = useCallback(
    (content: HTMLDivElement | null) => {
      if (!content || isMobile) return;
      if (sidebarScroll?.sessionId !== sessionId) {
        sidebarScroll = { sessionId, top: 0 };
      }
      content.scrollTop = sidebarScroll.top;
    },
    [isMobile, sessionId],
  );
  const activeHref = links.reduce<DashboardPath | undefined>(
    (active, { href }) => {
      const matches =
        pathname === href ||
        (href !== '/manage' && pathname.startsWith(href + '/'));
      return matches && (!active || href.length > active.length) ? href : active;
    },
    undefined,
  );

  return (
    <Sidebar side="left" collapsible="icon">
      <SidebarHeader className="h-16 shrink-0 flex-row items-center ps-5 pe-14 xl:pe-5">
        {showContent && (
          <Link
            href="/"
            onClick={() => setOpenMobile(false)}
            className="rounded-sm font-storefront text-xl font-semibold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-4"
          >
            Marketplace
          </Link>
        )}
      </SidebarHeader>
      <SidebarContent
        ref={restoreScroll}
        onScroll={(event) => {
          if (!isMobile) {
            sidebarScroll = { sessionId, top: event.currentTarget.scrollTop };
          }
        }}
        className="overflow-y-auto px-5 duration-300 ease-linear"
      >
        <nav aria-label="Dashboard" className="mb-6">
          <ul className="flex flex-col gap-1">
            {links.map(({ href, name }) => {
              const Icon = icons[href];
              const active = href === activeHref;

              return (
                <li key={href}>
                  <Link
                    href={href}
                    prefetch={href.endsWith('/analysis') ? false : undefined}
                    aria-label={name}
                    aria-current={active ? 'page' : undefined}
                    onClick={() => setOpenMobile(false)}
                    className={cn(
                      'group menu-item min-h-11',
                      active ? 'menu-item-active' : 'menu-item-inactive',
                      !showContent && 'justify-center',
                    )}
                  >
                    <Icon
                      aria-hidden="true"
                      className={cn(
                        'size-5 shrink-0',
                        active
                          ? 'menu-item-icon-active'
                          : 'menu-item-icon-inactive',
                      )}
                    />
                    {showContent && <span>{name}</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </SidebarContent>
    </Sidebar>
  );
}
