export const WEIGHT_HREF = '/progress/weight';
export const WEIGHT_ENTRIES_HREF = `${WEIGHT_HREF}/entries`;

/** WJ·04, for the entry just saved (the page reloads it from the API). */
export const loggedHref = (entryId: string) =>
  `${WEIGHT_HREF}/logged?${new URLSearchParams({ entry: entryId })}`;
