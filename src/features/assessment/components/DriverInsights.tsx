import { cn } from '@/lib/utils';

import { DRIVER_BADGES } from '../driver-levels';
import type { Profile } from '../schemas';

import { DriverRadar } from './DriverRadar';

type DriverInsightsProps = Pick<Profile, 'drivers' | 'standsOut'>;

/** P2·10 "(1)": once every driver is scored, the radar and the drivers that stand out. */
export function DriverInsights({ drivers, standsOut }: DriverInsightsProps) {
  const scored = drivers.flatMap((driver) =>
    driver.score === null ? [] : [{ ...driver, score: driver.score }],
  );
  const highlights = standsOut.drivers.flatMap((key) => {
    const driver = drivers.find((d) => d.key === key);
    return driver ? [driver] : [];
  });

  return (
    <div className="mx-5 border-t border-border py-8 md:mx-10 md:py-10">
      <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:gap-12">
        <DriverRadar drivers={scored} />
        <section aria-labelledby="stands-out-title">
          <p className="text-overline text-orange-700 uppercase">What stands out</p>
          <h2 id="stands-out-title" className="mt-3 text-h3 text-heading md:text-h2">
            {standsOut.headline}
          </h2>
          <ul
            aria-label="Legend"
            className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-body-compact text-muted"
          >
            <li className="flex items-center gap-2">
              <span aria-hidden="true" className="h-0.5 w-4 rounded-full bg-primary" />
              Your profile
            </li>
            <li className="flex items-center gap-2">
              <span aria-hidden="true" className="h-0.5 w-4 rounded-full bg-success-800" />
              Typical healthy range
            </li>
          </ul>
          <ul className="mt-6 flex flex-col gap-3">
            {highlights.map((driver) => {
              const badge = driver.level ? DRIVER_BADGES[driver.level] : undefined;
              return (
                <li
                  key={driver.key}
                  className="flex items-center justify-between gap-4 rounded-md bg-slate-100 px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="text-body-md font-semibold text-heading">{driver.label}</p>
                    <p className="text-body-compact text-muted">{driver.description}</p>
                  </div>
                  {badge && (
                    <span
                      className={cn(
                        'inline-flex h-6 shrink-0 items-center rounded-md px-2 text-caption font-bold',
                        badge.className,
                      )}
                    >
                      {badge.label}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </div>
  );
}
