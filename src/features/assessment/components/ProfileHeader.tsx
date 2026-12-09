import { CheckIcon, ClockIcon } from '@/components/ui/icons';

import type { Profile } from '../schemas';

type ProfileHeaderProps = Pick<Profile, 'stage' | 'answered' | 'total'> & {
  /** Signed-in members are named in the title (P2·10A "(1)"). */
  firstName?: string;
};

/** P2·10: whether Dr. Dieter has reviewed it yet, then the title. */
export function ProfileHeader({ stage, answered, total, firstName }: ProfileHeaderProps) {
  return (
    <header>
      {stage === 'complete' ? (
        <p className="flex items-center gap-2 text-body-compact font-semibold text-success-800">
          <CheckIcon strokeWidth={2.5} className="size-4 text-success-500" />
          Assessment complete · {answered} of {total} answered
        </p>
      ) : (
        // Not drawn: the online answers only, before the call (user approved the wording).
        <p className="flex items-center gap-2 text-body-compact font-semibold text-muted">
          <ClockIcon className="size-4" />
          Assessment only · not yet reviewed
        </p>
      )}
      <h1 className="mt-3 text-h2 text-heading md:text-tagline">
        Here&apos;s your Metabolic-Weight Profile{firstName ? `, ${firstName}` : ''}
      </h1>
      <p className="mt-2 text-body-md text-muted">
        What your answers show, and the best next step for you.
      </p>
    </header>
  );
}
