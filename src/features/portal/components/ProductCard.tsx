import { useId, type ComponentType } from 'react';

import type { IconProps } from '@/components/ui/icons';

import { ButtonLink } from '@/components/ui/ButtonLink';
import { tourTarget, type TourTarget } from '@/features/tour';

type ProductCardProps = {
  icon: ComponentType<IconProps>;
  /** Small caps title, e.g. "Consultations". */
  title: string;
  emptyTitle: string;
  emptyBody: string;
  /** "From $149 · 30 or 75 min" */
  priceLine: string;
  actionLabel: string;
  actionHref: string;
  /** Lit up by the product tour. */
  target?: TourTarget;
};

/** D·00 Consultations / Courses card for a member who has nothing of that kind yet. */
export function ProductCard({
  icon: Icon,
  title,
  emptyTitle,
  emptyBody,
  priceLine,
  actionLabel,
  actionHref,
  target,
}: ProductCardProps) {
  const titleId = useId();

  return (
    <section
      aria-labelledby={titleId}
      {...(target && tourTarget(target))}
      className="flex flex-col rounded-lg border border-border bg-background p-5 md:p-7"
    >
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="flex size-11 items-center justify-center rounded-lg bg-accent-subtle text-accent"
        >
          <Icon className="size-5" />
        </span>
        <h2 id={titleId} className="text-eyebrow font-bold tracking-widest text-muted uppercase">
          {title}
        </h2>
      </div>
      <div className="mt-4 rounded-lg bg-surface px-5 pt-5 pb-4 text-center">
        <h3 className="text-subheading font-semibold text-heading">{emptyTitle}</h3>
        <p className="mx-auto mt-2 max-w-108 text-body text-muted">{emptyBody}</p>
      </div>
      <div className="mt-4 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <p className="text-body-sm text-muted">{priceLine}</p>
        <ButtonLink href={actionHref} variant="secondary" size="md" className="md:px-6">
          {actionLabel}
        </ButtonLink>
      </div>
    </section>
  );
}
