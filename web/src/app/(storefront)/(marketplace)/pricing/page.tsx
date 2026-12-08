import type { Metadata } from 'next';
import Link from 'next/link';
import { PlanCards, PlanNavigation } from '@/billing/plan-cards';
import { loadPlans } from '@/billing/plans';
import { buttonVariants } from '@/storefront/ui/button';

export const metadata: Metadata = { title: 'Pricing' };

export default async function PricingPage({
  searchParams,
}: PageProps<'/pricing'>) {
  const query = await searchParams;
  const catalog = await loadPlans('/pricing', query);
  const viewingPlan = typeof query.plan === 'string' && Boolean(query.plan);

  return (
    <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
        Store pricing
      </h1>
      <p className="mt-2 mb-8 text-muted-foreground">
        Compare plans for selling on the Marketplace.
      </p>
      <PlanCards
        plans={catalog.plans}
        missing={catalog.missing}
        planAction={(plan) =>
          viewingPlan ? (
            plan.prices.length > 0 && (
              <Link
                href={{
                  pathname: '/manage/billing',
                  query: { plan: plan.code },
                }}
                prefetch={false}
                className={buttonVariants()}
              >
                Continue to billing
              </Link>
            )
          ) : (
            <Link
              href={{ pathname: '/pricing', query: { plan: plan.code } }}
              prefetch={false}
              className={buttonVariants({ variant: 'outline' })}
              aria-label={`View ${plan.name} plan`}
            >
              View plan
            </Link>
          )
        }
      />
      <PlanNavigation path="/pricing" {...catalog} />
    </section>
  );
}
