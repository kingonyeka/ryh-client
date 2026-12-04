'use client';

import { useEffect, useState } from 'react';

/** How far below the top of the window a section's top must pass to count as being read. */
const READING_LINE_PX = 120;

/**
 * Which of the given sections (by element id) the visitor is reading: the last one whose top has
 * scrolled past the reading line. The first one until any has.
 */
export function useScrollSpy(ids: readonly string[]) {
  const [activeId, setActiveId] = useState(ids[0]);

  useEffect(() => {
    let frame = 0;

    function update() {
      frame = 0;
      let current = ids[0];
      for (const id of ids) {
        const top = document.getElementById(id)?.getBoundingClientRect().top;
        if (top !== undefined && top <= READING_LINE_PX) current = id;
      }
      setActiveId(current);
    }

    function handleScroll() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    update();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [ids]);

  return activeId;
}
