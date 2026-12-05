'use client';

import { Dialog } from '@base-ui/react/dialog';
import { MessageCircle, X } from 'lucide-react';
import { usePathname } from 'next/navigation';
import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  ManagementAssistant,
  type AssistantScope,
} from './management-assistant';
import { Button } from './ui/button';

type AssistantAccess = {
  sessionId: string;
  store?: Exclude<AssistantScope, 'platform'>;
  isSuperAdmin: boolean;
};

const AssistantAccessContext = createContext<(access: AssistantAccess) => void>(
  () => {},
);

export function DashboardAssistantProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [access, setAccess] = useState<AssistantAccess>();

  return (
    <AssistantAccessContext.Provider value={setAccess}>
      {children}
      {access && (
        <AssistantLauncher
          key={access.sessionId}
          store={access.store}
          isSuperAdmin={access.isSuperAdmin}
        />
      )}
    </AssistantAccessContext.Provider>
  );
}

export function DashboardAssistantAccess({
  sessionId,
  store,
  isSuperAdmin,
}: AssistantAccess) {
  const setAccess = useContext(AssistantAccessContext);
  useLayoutEffect(() => {
    setAccess({ sessionId, store, isSuperAdmin });
  }, [setAccess, sessionId, store, isSuperAdmin]);
  return null;
}

type ScopeKind = 'store' | 'platform';

function AssistantLauncher({
  store,
  isSuperAdmin,
}: {
  store?: Exclude<AssistantScope, 'platform'>;
  isSuperAdmin: boolean;
}) {
  const pathname = usePathname();
  const [openScope, setOpenScope] = useState<ScopeKind | null>(null);
  const storeId = store?.storeId;

  useEffect(() => {
    if (pathname === '/manage/assistant' && storeId) setOpenScope('store');
    if (pathname === '/admin/assistant' && isSuperAdmin)
      setOpenScope('platform');
  }, [pathname, storeId, isSuperAdmin]);

  const platformRoute = pathname === '/admin' || pathname.startsWith('/admin/');
  const preferredScope =
    isSuperAdmin && (platformRoute || !store) ? 'platform' : 'store';
  const visibleScope =
    (openScope === 'store' && store) ||
    (openScope === 'platform' && isSuperAdmin)
      ? openScope
      : preferredScope;

  return (
    <>
      {store && (
        <AssistantPanel
          key={store.storeId}
          scope={store}
          showTrigger={visibleScope === 'store'}
          open={openScope === 'store'}
          onOpenChange={(open) => setOpenScope(open ? 'store' : null)}
        />
      )}
      {isSuperAdmin && (
        <AssistantPanel
          scope="platform"
          showTrigger={visibleScope === 'platform'}
          open={openScope === 'platform'}
          onOpenChange={(open) => setOpenScope(open ? 'platform' : null)}
        />
      )}
    </>
  );
}

function AssistantPanel({
  scope,
  open,
  showTrigger,
  onOpenChange,
}: {
  scope: AssistantScope;
  open: boolean;
  showTrigger: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog.Root
      modal={false}
      disablePointerDismissal
      open={open}
      onOpenChange={onOpenChange}
    >
      <Dialog.Trigger
        render={
          <Button
            type="button"
            hidden={!showTrigger}
            className="fixed right-4 bottom-4 z-60 rounded-full font-outfit shadow-theme-lg sm:right-6 sm:bottom-6"
          />
        }
      >
        <MessageCircle aria-hidden /> Assistant
      </Dialog.Trigger>
      <Dialog.Portal keepMounted>
        <Dialog.Popup className="fixed right-4 bottom-4 z-70 flex h-[min(38rem,calc(100dvh-2rem))] w-[calc(100%-2rem)] max-w-md flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white text-gray-900 shadow-theme-lg outline-none sm:right-6 sm:bottom-6 data-[closed]:hidden">
          <header className="flex items-start justify-between gap-4 border-b border-gray-200 px-4 py-3">
            <div className="min-w-0">
              <Dialog.Title className="font-semibold">
                {scope === 'platform'
                  ? 'Platform assistant'
                  : 'Store assistant'}
              </Dialog.Title>
              <Dialog.Description className="truncate text-sm text-gray-600">
                {scope === 'platform'
                  ? 'Platform administration'
                  : scope.storeName}
              </Dialog.Description>
            </div>
            <Dialog.Close
              render={
                <Button
                  type="button"
                  size="icon-sm"
                  variant="ghost"
                  aria-label="Close assistant"
                />
              }
            >
              <X aria-hidden />
            </Dialog.Close>
          </header>
          <ManagementAssistant scope={scope} active={open} />
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
