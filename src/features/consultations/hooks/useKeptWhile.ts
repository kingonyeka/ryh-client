'use client';

import { useState } from 'react';

/**
 * `value`, except that while `isKept` it stays what it was. A change screen on its way out keeps
 * showing the booking as it was, while the cache already holds the changed one for the next page.
 */
export function useKeptWhile<T>(value: T, isKept: boolean) {
  const [kept, setKept] = useState(value);
  // Follows the value until it's kept (React's "adjust state while rendering" pattern).
  if (!isKept && kept !== value) setKept(value);
  return isKept ? kept : value;
}
