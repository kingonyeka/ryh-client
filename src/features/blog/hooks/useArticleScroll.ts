'use client';

import { useEffect, useState } from 'react';

/** Below the sticky header (h-18) with some room: a section counts as reached from here. */
const READING_LINE_PX = 120;
const PERCENT = 100;

export type ArticleScroll = {
  /** 0–1: how much of the article has been read. */
  progress: number;
  /** The section being read, for "On this page". */
  activeId: string | null;
};

function measure(bodyId: string, sectionIds: readonly string[]): ArticleScroll {
  const body = document.getElementById(bodyId);
  if (!body) return { progress: 0, activeId: sectionIds[0] ?? null };
  const rect = body.getBoundingClientRect();
  // Read from when the article's top meets the reading line until its end is in view.
  const travel = rect.height - (window.innerHeight - READING_LINE_PX);
  const read = READING_LINE_PX - rect.top;
  const progress = travel > 0 ? Math.min(1, Math.max(0, read / travel)) : 1;

  let activeId = sectionIds[0] ?? null;
  for (const id of sectionIds) {
    const top = document.getElementById(id)?.getBoundingClientRect().top;
    if (top !== undefined && top <= READING_LINE_PX) activeId = id;
  }
  return { progress, activeId };
}

/**
 * How far the article (the element with `bodyId`) has been read, and which section is on screen.
 * Measured on scroll and resize, at most once a frame.
 */
export function useArticleScroll(bodyId: string, sectionIds: readonly string[]): ArticleScroll {
  const [scroll, setScroll] = useState<ArticleScroll>({
    progress: 0,
    activeId: sectionIds[0] ?? null,
  });
  const key = sectionIds.join(' ');

  useEffect(() => {
    const ids = key ? key.split(' ') : [];
    let frame = 0;
    const update = () => {
      frame = 0;
      const next = measure(bodyId, ids);
      // Only a change of a percent or of section re-renders.
      setScroll((current) =>
        Math.round(current.progress * PERCENT) === Math.round(next.progress * PERCENT) &&
        current.activeId === next.activeId
          ? current
          : next,
      );
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [bodyId, key]);

  return scroll;
}
