import { cookies } from 'next/headers';
import { getServerApi } from '@/lib/api/server';
import { StopImpersonation } from './stop-impersonation';

export async function ImpersonationBanner() {
  const jar = await cookies();
  if (!jar.has('mte.session_token') && !jar.has('__Secure-mte.session_token')) {
    return null;
  }

  const api = await getServerApi();
  const { body } = await api.request('/api/v1/auth/get-session', 'get', {
    query: { disableCookieCache: true, disableRefresh: true },
  });
  if (!body?.session.impersonatedBy) return null;

  return (
    <aside
      aria-label="Impersonation session"
      className="sticky bottom-0 z-[55] border-t border-amber-400 bg-amber-100 px-4 py-3 text-sm text-amber-950 shadow-lg"
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
        <p className="min-w-0 break-words">
          <strong>Impersonating</strong> {body.user.name} ({body.user.email})
        </p>
        <StopImpersonation />
      </div>
    </aside>
  );
}
