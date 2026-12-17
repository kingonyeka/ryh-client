import { DRIVER_BADGES, driverScoreText, type Profile } from '@/features/assessment';
import { cn } from '@/lib/utils';

const LEVEL_TEXT: Record<string, string> = {
  high: 'text-error-700',
  notable: 'text-warning-800',
};

/** RP·03 "Your result": the score and its level. */
export function ResultBox({ profile }: { profile: Profile }) {
  const { score, maxScore, level, scale } = profile;
  return (
    <>
      <div className="flex items-center gap-6 rounded-lg bg-surface p-5 md:p-6">
        <p className="shrink-0 text-center">
          <span className="block text-display text-foreground">{score}</span>
          <span className="text-caption text-muted">of {maxScore}</span>
        </p>
        <div className="min-w-0">
          <p className="text-eyebrow tracking-wide text-warning-800 uppercase">
            Your level · {level.label}
          </p>
          <h3 className="mt-1 text-body-md font-semibold text-heading">{level.title}</h3>
          <p className="mt-1 text-caption text-muted">{level.summary}</p>
        </div>
      </div>
      <p className="mt-4 text-caption text-muted">
        Scale: {scale.map((band) => `${band.label} ${band.min}–${band.max}`).join(' · ')}
      </p>
    </>
  );
}

type DriversTableProps = {
  profile: Profile;
  /** Before the call, drivers without a score say when they're asked; after it they're left out. */
  isReviewed: boolean;
};

/** RP·03 "What stands out": each driver with its score, highest first. */
export function DriversTable({ profile, isReviewed }: DriversTableProps) {
  const drivers = profile.drivers
    .filter((driver) => !isReviewed || driver.score !== null)
    .toSorted((a, b) => (b.score ?? -1) - (a.score ?? -1));

  return (
    <>
      <table className="w-full border-separate border-spacing-0 overflow-hidden rounded-lg border border-border text-left text-body-compact">
        <thead className="bg-surface text-caption">
          <tr>
            <th scope="col" className="px-4 py-3 font-semibold text-muted md:px-5">
              Driver
            </th>
            <th scope="col" className="px-2 py-3 font-semibold text-heading md:w-34">
              Score
            </th>
            <th scope="col" className="px-4 py-3 font-semibold text-heading md:w-35">
              Level
            </th>
          </tr>
        </thead>
        <tbody>
          {drivers.map(({ key, label, score, level }) => (
            <tr key={key} className="[&>*]:border-t [&>*]:border-border">
              <th scope="row" className="px-4 py-3 font-normal text-muted md:px-5">
                {label}
              </th>
              {score === null ? (
                <td colSpan={2} className="px-2 py-3 text-muted">
                  Asked on your call
                </td>
              ) : (
                <>
                  <td className="px-2 py-3 font-semibold whitespace-nowrap text-heading">
                    {driverScoreText(score)}
                  </td>
                  <td
                    className={cn(
                      'px-4 py-3 font-semibold',
                      LEVEL_TEXT[level ?? ''] ?? 'text-heading',
                    )}
                  >
                    {level && DRIVER_BADGES[level]?.label}
                  </td>
                </>
              )}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-4 text-body-compact text-foreground">{profile.standsOut.headline}</p>
    </>
  );
}

/** "Your answers": a row per section of the assessment. */
export function answerRows({ summary = [] }: Profile) {
  return summary.map(({ title, lines }) => ({ label: title, value: lines.join(' · ') }));
}
