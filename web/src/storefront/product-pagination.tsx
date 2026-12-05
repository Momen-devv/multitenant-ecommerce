import Link from 'next/link';
import { Button } from './ui/button';

type PageHref = React.ComponentProps<typeof Link>['href'];

export function ProductPagination({
  label,
  first,
  next,
}: {
  label: string;
  first?: PageHref;
  next?: PageHref;
}) {
  if (!first && !next) return null;

  return (
    <nav aria-label={label} className="mt-8 flex flex-wrap gap-3">
      {first && (
        <Button variant="outline" asChild>
          <Link href={first}>First page</Link>
        </Button>
      )}
      {next && (
        <Button variant="outline" asChild>
          <Link href={next}>Next page</Link>
        </Button>
      )}
    </nav>
  );
}
