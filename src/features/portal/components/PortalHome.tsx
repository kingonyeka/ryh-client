'use client';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { CalendarIcon, PlayCircleIcon } from '@/components/ui/icons';

import {
  PORTAL_ACTIONS,
  CONSULTATION_FROM_CENTS,
  COURSE_FROM_CENTS,
  PRICE_CURRENCY,
} from '../constants';
import { useRequireAccount } from '@/hooks/useRequireAccount';
import { formatMoney } from '@/lib/format-money';
import { useToday } from '../hooks/useToday';
import { AssessmentHero } from './AssessmentHero';
import { HelpBar } from './HelpBar';
import { PortalHomeSkeleton } from './PortalHomeSkeleton';
import { ProductCard } from './ProductCard';

// D·00 shows whole prices without cents ("From $149").
function formatPrice(cents: number) {
  return formatMoney(cents, PRICE_CURRENCY, { isTrimmingWholeAmounts: true });
}

/** D·00: home for a new member with nothing booked yet. */
export function PortalHome() {
  const account = useRequireAccount();
  const today = useToday();

  const name = account.data?.firstName;

  return (
    <main className="flex-1 px-6 pt-8 pb-10 md:px-8 lg:px-20 lg:pt-10">
      <div className="mx-auto w-full max-w-7xl">
        {account.data && today && <p className="text-body-sm text-muted">{today}</p>}
        <h1 className="mt-2 text-h1-mobile font-bold text-heading md:text-h1">
          {name ? `Welcome, ${name}` : 'Welcome'}
        </h1>

        {account.isPending && <PortalHomeSkeleton />}

        {account.isError && (
          <Alert tone="error" title="We couldn't load your account" className="mt-5 max-w-140">
            Please check your connection and try again.
            <Button
              variant="secondary"
              size="md"
              onClick={() => account.refetch()}
              className="mt-3 flex"
            >
              Try again
            </Button>
          </Alert>
        )}

        {account.data && (
          <>
            <p className="mt-2 text-body-lg text-muted">
              Your account is ready. Nothing booked yet, so here&apos;s the best place to start.
            </p>
            <AssessmentHero />
            <div className="mt-7 grid gap-6 lg:grid-cols-2">
              <ProductCard
                icon={CalendarIcon}
                title="Consultations"
                emptyTitle="No consultations booked yet"
                emptyBody="Video visits with Dr. Dieter. He reviews your profile before the call and sends a written report after."
                priceLine={`From ${formatPrice(CONSULTATION_FROM_CENTS)} · 30 or 75 min`}
                actionLabel="Book a consultation"
                actionHref={PORTAL_ACTIONS.book}
              />
              <ProductCard
                icon={PlayCircleIcon}
                title="Courses"
                emptyTitle="You haven't started a course yet"
                emptyBody="Learn at your own pace with short videos, quizzes and weekly habits. The first lesson of every course is free."
                priceLine={`From ${formatPrice(COURSE_FROM_CENTS)} · first lesson free`}
                actionLabel="Browse courses"
                actionHref={PORTAL_ACTIONS.courses}
              />
            </div>
            <HelpBar />
          </>
        )}
      </div>
    </main>
  );
}
