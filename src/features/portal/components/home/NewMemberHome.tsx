import { CalendarIcon, PlayCircleIcon } from '@/components/ui/icons';
import { formatPrice } from '@/features/checkout';

import {
  CONSULTATION_FROM_CENTS,
  COURSE_FROM_CENTS,
  PORTAL_ACTIONS,
  PRICE_CURRENCY,
} from '../../constants';
import { AssessmentHero } from '../AssessmentHero';
import { HelpBar } from '../HelpBar';
import { ProductCard } from '../ProductCard';

type ConsultationCardProps = {
  /** They've had a consultation before, so it isn't their first. */
  isReturning?: boolean;
};

/** "Consultations": nothing booked, and how to book one. */
export function ConsultationCard({ isReturning = false }: ConsultationCardProps) {
  return (
    <ProductCard
      icon={CalendarIcon}
      title="Consultations"
      emptyTitle={isReturning ? 'No consultation coming up' : 'No consultations booked yet'}
      emptyBody="Video visits with Dr. Dieter. He reviews your profile before the call and sends a written report after."
      priceLine={`From ${formatPrice(CONSULTATION_FROM_CENTS, PRICE_CURRENCY)} · 30 or 75 min`}
      actionLabel="Book a consultation"
      actionHref={PORTAL_ACTIONS.book}
    />
  );
}

/** D·00: the body of Home for a new member with nothing booked yet. */
export function NewMemberHome() {
  return (
    <>
      <AssessmentHero />
      <div className="mt-7 grid gap-6 lg:grid-cols-2">
        <ConsultationCard />
        <ProductCard
          icon={PlayCircleIcon}
          title="Courses"
          emptyTitle="You haven't started a course yet"
          emptyBody="Learn at your own pace with short videos, quizzes and weekly habits. The first lesson of every course is free."
          priceLine={`From ${formatPrice(COURSE_FROM_CENTS, PRICE_CURRENCY)} · first lesson free`}
          actionLabel="Browse courses"
          actionHref={PORTAL_ACTIONS.courses}
        />
      </div>
      <HelpBar />
    </>
  );
}
