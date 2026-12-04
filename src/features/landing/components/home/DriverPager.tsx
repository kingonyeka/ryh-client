import { PauseIcon, PlayIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

import type { Driver } from '../../types';

const FOCUS_CLASSES =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

const BOX_CLASSES =
  'flex size-9 items-center justify-center rounded-md border border-border bg-background text-caption text-muted hover:bg-action-hover';

type DriverPagerProps = {
  drivers: readonly Driver[];
  activeIndex: number;
  intervalMs: number;
  isPlaying: boolean;
  isRunning: boolean;
  onSelect: (index: number) => void;
  onTogglePlaying: () => void;
};

/**
 * Under the explorer: the current driver's name with a bar that fills until the next one, numbers
 * for the others, and pause / play. Below 1200px it is the only way to pick a driver.
 */
export function DriverPager({
  drivers,
  activeIndex,
  intervalMs,
  isPlaying,
  isRunning,
  onSelect,
  onTogglePlaying,
}: DriverPagerProps) {
  return (
    <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
      {drivers.map((driver, index) => {
        const isActive = index === activeIndex;
        const label = `Show driver ${index + 1} of ${drivers.length}: ${driver.title}`;

        return (
          // One element per driver whether active or not, so focus stays on it when it is chosen.
          <button
            key={driver.id}
            type="button"
            aria-label={label}
            aria-current={isActive || undefined}
            onClick={() => onSelect(index)}
            className={cn(
              FOCUS_CLASSES,
              isActive
                ? 'flex h-11 flex-col justify-center gap-1 rounded-lg bg-brand-deep px-4 text-caption font-medium text-on-brand'
                : BOX_CLASSES,
            )}
          >
            {isActive ? (
              <>
                {driver.title}
                <span className="block h-1 w-full overflow-hidden rounded-full bg-brand">
                  <span
                    // Restarts for each driver; pauses with the timer.
                    key={driver.id}
                    className="block h-full origin-left animate-progress rounded-full bg-primary"
                    style={{
                      animationDuration: `${intervalMs}ms`,
                      animationPlayState: isRunning ? 'running' : 'paused',
                    }}
                  />
                </span>
              </>
            ) : (
              index + 1
            )}
          </button>
        );
      })}
      <button
        type="button"
        onClick={onTogglePlaying}
        aria-label={isPlaying ? 'Pause drivers' : 'Play drivers'}
        className={cn(BOX_CLASSES, FOCUS_CLASSES)}
      >
        {isPlaying ? <PauseIcon className="size-4" /> : <PlayIcon className="size-4" />}
      </button>
    </div>
  );
}
