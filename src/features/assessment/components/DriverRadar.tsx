import { DRIVER_MAX, HEALTHY_RANGE, driverScoreText } from '../driver-levels';

type RadarDriver = { key: string; label: string; score: number };

const SIZE = 100;
const CENTRE = SIZE / 2;
// The shape's outer edge, and where the labels sit, as a share of the box (labels need room).
const RADIUS = 30;
const LABEL_RADIUS = 43;
const GRID_STEPS = [1 / 3, 2 / 3, 1];
const PERCENT = 100;

/** A point `share` of the way out along axis `index` of `count`, starting at the top. */
function pointAt(index: number, count: number, share: number, radius = RADIUS) {
  const angle = (2 * Math.PI * index) / count - Math.PI / 2;
  return {
    x: CENTRE + Math.cos(angle) * radius * share,
    y: CENTRE + Math.sin(angle) * radius * share,
  };
}

function polygon(count: number, shareAt: (index: number) => number) {
  return Array.from({ length: count }, (_, index) => {
    const { x, y } = pointAt(index, count, shareAt(index));
    return `${x},${y}`;
  }).join(' ');
}

/**
 * P2·10 "(1)": the six drivers on a radar, against the typical healthy range. The labels are HTML
 * around the drawing, so they stay readable at any size. Screen readers get one summary instead.
 */
export function DriverRadar({ drivers }: { drivers: readonly RadarDriver[] }) {
  const count = drivers.length;
  const summary = drivers.map((d) => `${d.label} ${d.score} of ${DRIVER_MAX}`).join(', ');

  return (
    <div
      role="img"
      aria-label={`Your driver scores: ${summary}.`}
      className="relative mx-auto aspect-square w-full max-w-104"
    >
      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        aria-hidden="true"
        className="absolute inset-0 size-full"
      >
        {GRID_STEPS.map((step) => (
          <polygon
            key={step}
            points={polygon(count, () => step)}
            className="fill-navy-50 stroke-slate-200"
            strokeWidth={0.4}
          />
        ))}
        {drivers.map((driver, index) => {
          const end = pointAt(index, count, 1);
          return (
            <line
              key={driver.key}
              x1={CENTRE}
              y1={CENTRE}
              x2={end.x}
              y2={end.y}
              className="stroke-slate-200"
              strokeWidth={0.4}
            />
          );
        })}
        <polygon
          data-testid="radar-healthy"
          points={polygon(count, () => HEALTHY_RANGE / DRIVER_MAX)}
          className="fill-success-50 stroke-success-800"
          strokeWidth={0.5}
          strokeDasharray="1.5 1"
        />
        <polygon
          data-testid="radar-profile"
          points={polygon(count, (index) => (drivers[index]?.score ?? 0) / DRIVER_MAX)}
          className="fill-orange-100 stroke-primary"
          fillOpacity={0.7}
          strokeWidth={0.8}
          strokeLinejoin="round"
        />
        {drivers.map((driver, index) => {
          const { x, y } = pointAt(index, count, driver.score / DRIVER_MAX);
          return (
            <circle
              key={driver.key}
              cx={x}
              cy={y}
              r={1.2}
              className="fill-background stroke-primary"
              strokeWidth={0.6}
            />
          );
        })}
      </svg>

      {drivers.map((driver, index) => {
        const { x, y } = pointAt(index, count, 1, LABEL_RADIUS);
        return (
          <span
            key={driver.key}
            aria-hidden="true"
            className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center text-center whitespace-nowrap"
            style={{ left: `${(x / SIZE) * PERCENT}%`, top: `${(y / SIZE) * PERCENT}%` }}
          >
            <span className="text-body-compact font-semibold text-heading">{driver.label}</span>
            <span className="text-caption text-orange-700">{driverScoreText(driver.score)}</span>
          </span>
        );
      })}
    </div>
  );
}
