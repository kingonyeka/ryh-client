// Driver scores run 0–5 in steps of 0.5 (references/api-reference.md → profile `drivers`).
export const DRIVER_MAX = 5;

/**
 * "Typical healthy range" on the radar: the frames draw it at about 1.5 on every axis, just under
 * where the API's "mild" level starts (2). The API doesn't send it yet (user: use 1.5 for now;
 * the backend may add it later).
 */
export const HEALTHY_RANGE = 1.5;

// P2·10 "(1)": each driver level's badge, mapped to the closest tokens.
export const DRIVER_BADGES: Record<string, { label: string; className: string }> = {
  high: { label: 'High', className: 'bg-error-50 text-error-800' },
  notable: { label: 'Notable', className: 'bg-warning-50 text-warning-800' },
  mild: { label: 'Mild', className: 'bg-warning-50 text-warning-800' },
  low: { label: 'Healthy', className: 'bg-success-50 text-success-800' },
};

/** "4.5 / 5" */
export function driverScoreText(score: number) {
  return `${score} / ${DRIVER_MAX}`;
}
