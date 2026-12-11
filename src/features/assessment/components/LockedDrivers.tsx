import { LockIcon } from '@/components/ui/icons';

// A made-up radar and driver rows, only ever shown blurred: the real ones come after the call.
const RADAR_GRID = ['50,8 88,30 88,72 50,94 12,72 12,30', '50,26 72,39 72,63 50,76 28,63 28,39'];
const RADAR_SHAPE = '50,18 80,36 70,70 50,82 24,66 30,34';
const PREVIEW_ROWS = 3;

/**
 * P2·10: the driver breakdown, locked until Dr. Dieter asks the rest on the call. The preview
 * is decorative; the line under the lock says why it's locked (user).
 */
export function LockedDrivers() {
  return (
    <div className="relative overflow-hidden bg-slate-200">
      <div
        aria-hidden="true"
        className="grid gap-10 px-5 py-10 opacity-70 blur-sm md:grid-cols-2 md:px-10 md:py-16"
      >
        <svg viewBox="0 0 100 100" className="mx-auto size-64 md:size-80">
          {RADAR_GRID.map((points) => (
            <polygon
              key={points}
              points={points}
              fill="none"
              stroke="currentColor"
              className="text-slate-300"
            />
          ))}
          <polygon
            points={RADAR_SHAPE}
            className="fill-orange-100 stroke-primary"
            strokeWidth={1.5}
          />
        </svg>
        <div className="hidden flex-col justify-center gap-4 md:flex">
          <span className="h-3 w-24 rounded-full bg-orange-100" />
          <span className="h-8 w-4/5 rounded-md bg-slate-300" />
          <span className="h-8 w-3/5 rounded-md bg-slate-300" />
          {Array.from({ length: PREVIEW_ROWS }, (_, index) => (
            <span key={index} className="mt-2 h-14 rounded-md bg-slate-100" />
          ))}
        </div>
      </div>
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-6 text-center">
        <span className="flex size-24 items-center justify-center rounded-full border-4 border-slate-100 bg-background text-navy-900">
          <LockIcon className="size-8" />
        </span>
        <p className="rounded-md bg-background px-3 py-2 text-body-compact font-semibold text-heading">
          Dr. Dieter completes this on your call.
        </p>
      </div>
    </div>
  );
}
