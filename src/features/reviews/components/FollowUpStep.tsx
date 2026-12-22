import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { CheckCircleIcon, HomeIcon, MessageIcon, ShieldIcon } from '@/components/ui/icons';
import { newMessageHref } from '@/features/messages';
import { cn } from '@/lib/utils';

import { RATING_WORDS, type ReviewDraft } from '../draft';
import { tagLabel } from '../tags';
import { StarTiles } from './ReviewParts';

const HOME_HREF = '/home';
const PHONE_DIGITS = 4;

type Step = { title: string; detail: string; when?: string };

function aboutLine(tags: readonly string[]) {
  const labels = tags.map((tag) => tagLabel(tag).toLowerCase());
  if (labels.length === 0) return 'Including anything you wrote';
  if (labels.length === 1) return `Including what you said about ${labels[0]}`;
  return `Including what you said about ${labels.slice(0, -1).join(', ')} and ${labels.at(-1)}`;
}

function steps(draft: ReviewDraft, phone: string | null, clinician: string): Step[] {
  const first = {
    title: 'The care team reads your feedback',
    detail: aboutLine(draft.tags),
    when: 'Today',
  };
  if (!draft.contactMe) {
    return [
      first,
      {
        title: `${clinician} reads it too`,
        detail: 'Feedback shapes how future consultations run.',
      },
    ];
  }
  const by = phone
    ? `By message or phone ending ${phone.slice(-PHONE_DIGITS)}`
    : 'By message or email';
  return [
    first,
    {
      title: 'We contact you',
      detail: `${by}, whichever suits you`,
      when: 'Within 1 business day',
    },
    {
      title: 'We go through your next steps together',
      detail: 'So nothing from your consultation is missed',
    },
  ];
}

type FollowUpStepProps = { draft: ReviewDraft; phone: string | null; clinician: string };

/** RV·05: after a 1–2 star rating, what the care team does next. */
export function FollowUpStep({ draft, phone, clinician }: FollowUpStepProps) {
  return (
    <div className="mx-auto w-full max-w-180 text-center">
      <span className="mx-auto flex size-18 items-center justify-center rounded-md bg-navy-100 text-heading">
        <MessageIcon className="size-8" />
      </span>
      <h1 className="mt-6 text-h1-mobile text-heading md:text-tagline">Thanks for telling us</h1>
      <p className="mx-auto mt-3 max-w-130 text-body-lg text-muted">
        {draft.contactMe ? (
          <>
            Your feedback went straight to the care team. Someone will reach out{' '}
            <strong className="font-semibold text-heading">within 1 business day</strong> to put
            things right.
          </>
        ) : (
          'Your feedback went straight to the care team. It helps us put things right.'
        )}
      </p>

      <section
        aria-labelledby="follow-up-next"
        className="mt-8 rounded-lg border border-border bg-background p-5 text-left md:p-7"
      >
        <h2 id="follow-up-next" className="text-caption font-bold text-muted">
          What happens next
        </h2>
        <ol className="mt-5 flex flex-col gap-5">
          {steps(draft, phone, clinician).map(({ title, detail, when }, index) => (
            <li key={title} className="flex gap-4">
              <span
                aria-hidden="true"
                className={cn(
                  'flex size-8 shrink-0 items-center justify-center rounded-full text-body-sm font-bold',
                  index === 0 ? 'bg-navy-900 text-on-brand' : 'bg-navy-100 text-heading',
                )}
              >
                {index + 1}
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="text-body-lg font-bold text-heading">{title}</h3>
                <p className="text-body text-muted">{detail}</p>
              </div>
              {when && (
                <Badge tone={index === 0 ? 'accent' : 'neutral'} className="h-fit shrink-0">
                  {when}
                </Badge>
              )}
            </li>
          ))}
        </ol>
      </section>

      <section
        aria-label="Your rating"
        className="mt-6 flex flex-wrap items-center gap-3 rounded-lg border border-border bg-background px-5 py-4 text-left"
      >
        <StarTiles rating={draft.rating} />
        <p className="text-body font-semibold text-heading">{RATING_WORDS[draft.rating]}</p>
        <ul className="flex flex-wrap gap-2">
          {draft.tags.map((tag) => (
            <li
              key={tag}
              className="rounded-sm bg-surface px-2.5 py-1 text-caption text-foreground"
            >
              {tagLabel(tag)}
            </li>
          ))}
        </ul>
        {draft.contactMe && (
          <p className="flex items-center gap-1.5 rounded-sm bg-success-subtle px-2.5 py-1 text-caption font-medium text-success-strong sm:ml-auto">
            <CheckCircleIcon className="size-4" />
            Contact me
          </p>
        )}
      </section>

      <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
        <ButtonLink href={newMessageHref('consultation')} size="lg" className="px-8">
          <MessageIcon className="size-5" />
          Message the care team now
        </ButtonLink>
        <ButtonLink href={HOME_HREF} variant="secondary" size="lg" className="px-8">
          <HomeIcon className="size-5" />
          Go to dashboard
        </ButtonLink>
      </div>
      <p className="mt-6 flex items-center justify-center gap-2 text-caption text-muted">
        <ShieldIcon className="size-4 text-success-500" />
        Your feedback is private and never affects your care.
      </p>
    </div>
  );
}
