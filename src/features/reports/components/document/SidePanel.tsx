import calendarImage from '@/assets/portal/calendar-booked.png';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { ContentImage } from '@/components/ui/ContentImage';
import { ArrowRightIcon, DiscountIcon } from '@/components/ui/icons';

type NextStepCardProps = {
  title: string;
  text: string;
  /** The price or a credit, in the white box. */
  offer?: { title: string; detail: string };
  action: { label: string; href: string };
};

/** RP·03 side panel: what to do next. */
export function NextStepCard({ title, text, offer, action }: NextStepCardProps) {
  return (
    <section
      aria-label="Next step"
      className="relative overflow-hidden rounded-lg bg-orange-100 p-6"
    >
      <span aria-hidden="true" className="absolute top-0 right-0 size-21">
        <ContentImage
          src={calendarImage}
          alt=""
          fill
          sizes="84px"
          preview="skeleton"
          skeletonClassName="bg-transparent"
          className="object-contain"
        />
      </span>
      <p className="text-caption font-bold tracking-wide text-orange-800">Next step</p>
      <h2 className="mt-1 pr-14 text-h3 text-heading">{title}</h2>
      <p className="mt-3 text-body-compact text-foreground">{text}</p>
      {offer && (
        <div className="mt-4 flex items-center gap-3 rounded-md bg-background px-4 py-3">
          <DiscountIcon className="text-orange-700" />
          <div className="min-w-0">
            <p className="text-label font-semibold text-heading">{offer.title}</p>
            <p className="text-caption text-muted">{offer.detail}</p>
          </div>
        </div>
      )}
      <ButtonLink href={action.href} size="md" isFullWidth className="mt-4 text-label">
        {action.label}
        <ArrowRightIcon />
      </ButtonLink>
    </section>
  );
}

/** RP·03 side panel: where the report comes from and who sees it. */
export function AboutReport({ text }: { text: string }) {
  return (
    <section aria-label="Where this comes from" className="rounded-lg bg-slate-100 p-5">
      <h2 className="text-label font-semibold text-heading">About this report</h2>
      <p className="mt-3 text-caption text-muted">{text}</p>
      <dl className="mt-4 flex justify-between gap-4 text-caption">
        <dt className="text-muted">Who can see it</dt>
        <dd className="text-right font-semibold text-heading">You and your care team</dd>
      </dl>
    </section>
  );
}

export const PANEL_CARD_CLASSES = 'rounded-lg border border-border p-5 shadow-low';
