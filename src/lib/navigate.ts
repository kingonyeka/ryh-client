/** Leaves the app for another site (e.g. a payment provider's page). Kept apart so tests can mock it. */
export function openExternalPage(url: string) {
  window.location.assign(url);
}
