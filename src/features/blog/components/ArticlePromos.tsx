import completeCoursePhoto from '@/assets/marketing/courses/complete-course.jpg';
import programPhoto from '@/assets/marketing/coaching/hero.jpg';
import { formatMinutes } from '@/features/learning';
import { MARKETING_ROUTES, type Cohort } from '@/features/landing';

import { PROMOS } from '../content';
import { coverSrc } from '../cover-image';

import type { CourseWithPrice, InlinePromo, SidePromo } from '../promos';

import { AdCard } from './AdCard';
import { PromoCard } from './PromoCard';

const COHORT_DAY = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
});

/** "12 lessons · 1h 37m · Certificate" */
function courseMeta(course: CourseWithPrice) {
  return [
    PROMOS.lessons(course.lessons),
    formatMinutes(course.minutes),
    course.includes?.certificate && PROMOS.certificate,
  ]
    .filter(Boolean)
    .join(' · ');
}

function RelatedCourseCard({ course, className }: { course: CourseWithPrice; className?: string }) {
  const remote = coverSrc(course.thumbnailUrl);
  return (
    <PromoCard
      layout="side"
      label={{ text: PROMOS.relatedCourse, tone: 'accent' }}
      title={course.title}
      meta={courseMeta(course)}
      // Already a price: nothing for PriceText to fill in.
      price={course.price}
      // Decorative: the title names the course.
      image={
        remote ? { src: remote, isOptimized: true, alt: '' } : { src: completeCoursePhoto, alt: '' }
      }
      action={{ label: PROMOS.viewCourse, href: MARKETING_ROUTES.courses }}
      className={className}
    />
  );
}

type SidePromoCardProps = { promo: SidePromo; cohort: Cohort; className?: string };

/** BL4·02/03's side card: the related course, a partner's ad, or the 12-week program. */
export function SidePromoCard({ promo, cohort, className }: SidePromoCardProps) {
  switch (promo.kind) {
    case 'course':
      return <RelatedCourseCard course={promo.course} className={className} />;
    case 'ad':
      return <AdCard ad={promo.ad} layout="side" className={className} />;
    case 'program':
      return (
        <PromoCard
          layout="side"
          label={{ text: PROMOS.advert, tone: 'outline' }}
          title={PROMOS.program.title}
          text={PROMOS.program.text(COHORT_DAY.format(new Date(`${cohort.startDate}T00:00:00Z`)))}
          price={PROMOS.program.price}
          image={{ src: programPhoto, alt: '' }}
          action={{ label: PROMOS.program.button, href: MARKETING_ROUTES.coaching }}
          className={className}
        />
      );
  }
}

/** BL4·02's promo in the text: a partner's ad, or our Complete Metabolic Course. */
export function InlinePromoCard({ promo }: { promo: NonNullable<InlinePromo> }) {
  if (promo.kind === 'ad') return <AdCard ad={promo.ad} layout="inline" />;
  return (
    <PromoCard
      layout="inline"
      label={{ text: PROMOS.advert, tone: 'outline' }}
      title={PROMOS.course.title}
      text={PROMOS.course.text}
      price={PROMOS.course.price}
      image={{ src: completeCoursePhoto, alt: '' }}
      action={{ label: PROMOS.course.button, href: MARKETING_ROUTES.courses }}
    />
  );
}
