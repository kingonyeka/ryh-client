import type { ComponentType } from 'react';

import heartImage from '@/assets/portal/heart-pulse.png';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { ContentImage } from '@/components/ui/ContentImage';
import {
  CheckCircleIcon,
  DocumentIcon,
  EyeIcon,
  GearIcon,
  HeartPulseIcon,
  HomeIcon,
  LockIcon,
  UserIcon,
  UsersIcon,
  type IconProps,
} from '@/components/ui/icons';
import { Confetti } from '@/features/booking';
import { cn } from '@/lib/utils';

import { RATING_WORDS, type ReviewDraft } from '../draft';
import { StarTiles } from './ReviewParts';

const HOME_HREF = '/home';

type ThanksStepProps = {
  draft: ReviewDraft;
  firstName: string;
  /** "Jane T." */
  name: string;
  clinician: string;
  /** The visit's report, once it's out. */
  reportHref?: string;
};

type NextCard = { icon: ComponentType<IconProps>; tile: string; title: string; detail: string };

function nextCards(isShared: boolean, clinician: string): NextCard[] {
  return [
    isShared
      ? {
          icon: UsersIcon,
          tile: 'bg-orange-50 text-orange-700',
          title: 'Your review helps others',
          detail: 'Once our team checks it, people deciding on care can read it.',
        }
      : {
          icon: LockIcon,
          tile: 'bg-orange-50 text-orange-700',
          title: 'It stays private',
          detail: 'Only the care team sees it. You can share it later.',
        },
    {
      icon: EyeIcon,
      tile: 'bg-success-300 text-heading',
      title: `${clinician} reads every review`,
      detail: 'Feedback shapes how future consultations run.',
    },
    {
      icon: GearIcon,
      tile: 'border border-border-field text-heading',
      title: 'You’re in control',
      detail: 'Edit or remove your review anytime from this consultation.',
    },
  ];
}

/** RV·03: the review is in, and what happens with it. */
export function ThanksStep({ draft, firstName, name, clinician, reportHref }: ThanksStepProps) {
  return (
    <div className="mx-auto w-full max-w-240">
      <header className="relative overflow-hidden rounded-lg bg-slate-200 px-6 pt-10 pb-12 text-center">
        <Confetti isAtEdges />
        <div className="relative mx-auto size-30 md:size-36">
          <ContentImage src={heartImage} alt="" fill sizes="144px" className="object-contain" />
        </div>
        <p className="relative mx-auto mt-3 flex w-fit items-center gap-2 rounded-sm bg-background px-3 py-1.5 text-body-sm font-medium text-success-strong">
          <CheckCircleIcon className="size-4" />
          Review submitted
        </p>
        <h1 className="relative mt-4 text-h1-mobile text-heading md:text-tagline">
          Thank you, {firstName}!
        </h1>
        <p className="relative mt-2 text-body-lg text-foreground">
          {draft.share
            ? 'Your words help someone else take their first step.'
            : 'Your feedback helps us make every visit better.'}
        </p>
        <ul className="relative mx-auto mt-6 flex w-fit max-w-full flex-wrap items-center justify-center gap-x-4 gap-y-2 rounded-md bg-background px-5 py-3 text-body-sm text-foreground">
          <li className="flex items-center gap-3 font-semibold text-heading">
            <StarTiles rating={draft.rating} />
            {RATING_WORDS[draft.rating]}
          </li>
          {draft.recommendScore !== null && (
            <li className="flex items-center gap-2 sm:border-l sm:border-border sm:pl-4">
              <HeartPulseIcon className="size-4 text-primary" />
              Would recommend · {draft.recommendScore}/10
            </li>
          )}
          <li className="flex items-center gap-2 sm:border-l sm:border-border sm:pl-4">
            {draft.share ? <UserIcon className="size-4" /> : <LockIcon className="size-4" />}
            {draft.share ? `Shared as ${name}` : 'Kept private'}
          </li>
        </ul>
      </header>

      <h2 className="mt-12 text-caption font-bold tracking-wide text-muted">What happens now</h2>
      <ul className="mt-4 grid gap-4 md:grid-cols-3">
        {nextCards(draft.share, clinician).map(({ icon: Icon, tile, title, detail }) => (
          <li key={title} className="rounded-lg border border-border bg-background p-6">
            <span
              aria-hidden="true"
              className={cn('flex size-10 items-center justify-center rounded-md', tile)}
            >
              <Icon className="size-5" />
            </span>
            <h3 className="mt-4 text-body-lg font-semibold text-heading">{title}</h3>
            <p className="mt-1 text-body text-muted">{detail}</p>
          </li>
        ))}
      </ul>

      <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row">
        {reportHref && (
          <ButtonLink href={reportHref} size="lg" className="px-8">
            <DocumentIcon className="size-5" />
            Read your report
          </ButtonLink>
        )}
        <ButtonLink
          href={HOME_HREF}
          variant={reportHref ? 'secondary' : 'primary'}
          size="lg"
          className="px-8"
        >
          <HomeIcon className="size-5" />
          Go to dashboard
        </ButtonLink>
      </div>
    </div>
  );
}
