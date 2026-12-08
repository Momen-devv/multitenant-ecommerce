import Link from 'next/link';
import { storefrontWorkspaceLinks } from '@/lib/navigation';
import { Separator } from './ui/separator';

export function Footer() {
  return (
    <footer className="border-t bg-white">
      <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-5">
          <div className="col-span-2">
            <Link href="/" className="text-xl font-semibold tracking-tight">
              Marketplace
            </Link>
            <p className="mt-4 text-sm text-muted-foreground">
              A marketplace for independent stores.
            </p>
          </div>
          <nav aria-label="Workspaces" className="col-span-2 md:col-span-3">
            <h2 className="text-sm font-semibold">Workspaces</h2>
            <ul className="mt-4 space-y-2">
              {storefrontWorkspaceLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <Separator className="my-8" />
        <p className="text-xs text-muted-foreground">
          Storefront template by{' '}
          <a
            href="https://epicdesignlabs.com"
            className="underline hover:text-foreground"
          >
            Epic Design Labs
          </a>
        </p>
      </div>
    </footer>
  );
}
