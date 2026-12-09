import { cn } from '@/lib/utils';

import type { Profile } from '../schemas';

// Readiness is scored 1–5 on the call (references/api-reference.md → call questions).
const READINESS_STEPS = 5;

const CARD_CLASSES = 'rounded-lg border border-border bg-background px-7 py-8';

function Dashes({ filled }: { filled: number }) {
  return (
    <span aria-hidden="true" className="flex gap-2">
      {Array.from({ length: READINESS_STEPS }, (_, index) => (
        <span
          key={index}
          className={cn('h-1.5 w-6 rounded-full', index < filled ? 'bg-primary' : 'bg-slate-200')}
        />
      ))}
    </span>
  );
}

/** P2·10: the primary goal and readiness cards. Both can be missing (not designed). */
export function GoalReadiness({
  primaryGoal,
  readiness,
}: Pick<Profile, 'primaryGoal' | 'readiness'>) {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <section className={CARD_CLASSES}>
        <h2 className="text-eyebrow text-muted uppercase">Your primary goal</h2>
        <p className={cn('mt-2 text-h3', primaryGoal ? 'text-heading' : 'text-muted')}>
          {primaryGoal?.label ?? 'Not answered'}
        </p>
      </section>
      <section className={CARD_CLASSES}>
        <h2 className="text-eyebrow text-muted uppercase">Your readiness</h2>
        <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-3">
          <p className={cn('text-h3', readiness ? 'text-heading' : 'text-muted')}>
            {readiness
              ? `${readiness.label} · ${readiness.score} of ${READINESS_STEPS}`
              : 'Asked on your call'}
          </p>
          <Dashes filled={readiness?.score ?? 0} />
        </div>
      </section>
    </div>
  );
}
