'use client';

import { useEffect, useRef } from 'react';

import { sendPostStat } from '../api';

/** Counts one view of the post for the team's stats, once per visit to the page. */
export function PostViewStat({ slug }: { slug: string }) {
  const sentFor = useRef<string | null>(null);

  useEffect(() => {
    if (sentFor.current === slug) return;
    sentFor.current = slug;
    // Only a number on the team's dashboard: a failure doesn't concern the reader.
    sendPostStat(slug, 'view').catch(() => undefined);
  }, [slug]);

  return null;
}
