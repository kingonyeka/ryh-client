import { Button } from '@/components/ui/Button';
import { AlertTriangleIcon, PlusIcon, ScaleIcon } from '@/components/ui/icons';
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';

const STAT_COUNT = 4;

/** WJ·01 loading: the header, four tiles, the trend card and the side cards. */
export function JourneySkeleton() {
  return (
    <SkeletonGroup label="Loading your weight journey" className="mt-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: STAT_COUNT }, (_, index) => (
          <Skeleton key={index} tone="page" className="h-29 rounded-md" />
        ))}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_22.5rem]">
        <Skeleton tone="page" className="h-150 rounded-lg" />
        <div className="flex flex-col gap-6">
          <Skeleton tone="page" className="h-90 rounded-lg" />
          <Skeleton tone="page" className="h-49 rounded-lg" />
        </div>
      </div>
    </SkeletonGroup>
  );
}

/** Couldn't load: say so and offer to try again. */
export function WeightError({ title, onRetry }: { title: string; onRetry: () => void }) {
  return (
    <div
      role="alert"
      className="mt-6 flex flex-col items-center rounded-lg border border-border bg-background px-6 py-12 text-center"
    >
      <span
        aria-hidden="true"
        className="flex size-14 items-center justify-center rounded-full bg-error-50 text-error-700"
      >
        <AlertTriangleIcon className="size-6" />
      </span>
      <h2 className="mt-4 text-subheading text-heading">{title}</h2>
      <p className="mt-1 text-body text-muted">Check your connection and try again.</p>
      <Button variant="secondary" size="md" className="mt-6" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}

/** No start weight and no entries yet (not designed). */
export function NoWeightYet({ onLog }: { onLog: () => void }) {
  return (
    <div className="mt-6 flex flex-col items-center rounded-lg border border-border bg-background px-6 py-12 text-center">
      <span
        aria-hidden="true"
        className="flex size-14 items-center justify-center rounded-full bg-orange-50 text-orange-700"
      >
        <ScaleIcon className="size-6" />
      </span>
      <h2 className="mt-4 text-subheading text-heading">Log your first weight</h2>
      <p className="mt-1 max-w-110 text-body text-muted">
        Weigh in once a week, at the same time of day. Your trend, milestones and goal build from
        here, and Dr. Dieter sees them before your follow-up.
      </p>
      <Button size="md" className="mt-6" onClick={onLog}>
        <PlusIcon className="size-5" />
        Log your weight
      </Button>
    </div>
  );
}
