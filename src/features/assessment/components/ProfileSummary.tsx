import { ScoreRing } from '@/components/ui/ScoreRing';
import { cn } from '@/lib/utils';

import { LEVEL_STYLES } from '../profile-levels';
import type { Profile } from '../schemas';

import { ScaleBar } from './ScaleBar';

type ProfileSummaryProps = Pick<Profile, 'score' | 'maxScore' | 'level' | 'scale'>;

/** P2·10 top of the card: the score ring, the level and where it sits on the scale. */
export function ProfileSummary({ score, maxScore, level, scale }: ProfileSummaryProps) {
  return (
    <div className="flex flex-col gap-6 px-5 py-8 md:flex-row md:gap-10 md:px-10 md:py-10">
      <ScoreRing value={score} max={maxScore} thickness={8} className="size-40">
        <span className="text-display text-heading">{score}</span>
        <span className="text-body-compact text-muted">of {maxScore}</span>
      </ScoreRing>
      <div className="min-w-0 flex-1">
        <p
          className={cn(
            'inline-flex h-7 items-center rounded-full px-3 text-overline uppercase',
            LEVEL_STYLES[level.key].chip,
          )}
        >
          Your level · {level.label}
        </p>
        <h2 className="mt-4 text-h2 text-heading md:text-h1">{level.title}</h2>
        <p className="mt-3 text-body-md text-muted">{level.summary}</p>
        <div className="mt-6">
          <ScaleBar scale={scale} score={score} level={level} />
        </div>
      </div>
    </div>
  );
}
