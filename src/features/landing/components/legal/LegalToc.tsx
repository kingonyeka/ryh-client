'use client';

import { useMemo } from 'react';

import { cn } from '@/lib/utils';

import { useScrollSpy } from '../../hooks/useScrollSpy';
import type { LegalSection } from '../../types';

import { sectionNumber } from './section-number';

const TITLE = 'On this page';

function TocLinks({
  sections,
  activeId,
}: {
  sections: readonly LegalSection[];
  activeId?: string;
}) {
  return (
    <ol className="flex flex-col gap-1">
      {sections.map((section, index) => {
        const isActive = section.id === activeId;

        return (
          <li key={section.id}>
            <a
              href={`#${section.id}`}
              aria-current={isActive ? 'location' : undefined}
              className={cn(
                'flex min-h-9 items-center gap-2 rounded-md px-3 py-2 text-caption',
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
                isActive
                  ? 'bg-surface font-bold text-action-text'
                  : 'text-muted hover:text-action-text',
              )}
            >
              <span className={cn('font-bold', isActive ? 'text-primary' : 'text-muted')}>
                {sectionNumber(index)}
              </span>
              {section.title}
            </a>
          </li>
        );
      })}
    </ol>
  );
}

/**
 * "On this page": links to every section, marking the one being read. A sticky card beside the
 * text from 1200px; a closed disclosure above it on smaller screens.
 */
export function LegalToc({ sections }: { sections: readonly LegalSection[] }) {
  const ids = useMemo(() => sections.map((section) => section.id), [sections]);
  const activeId = useScrollSpy(ids);

  return (
    <>
      <nav
        aria-label={TITLE}
        data-reveal
        className="sticky top-24 hidden w-75 shrink-0 self-start rounded-lg border border-border bg-background px-5 pt-5 pb-4 lg:block"
      >
        <p className="text-eyebrow text-muted uppercase">{TITLE}</p>
        <TocLinks sections={sections} activeId={activeId} />
      </nav>
      <details
        data-reveal
        className="rounded-lg border border-border bg-background px-5 py-4 lg:hidden"
      >
        <summary className="text-label text-action-text">{TITLE}</summary>
        <nav aria-label={TITLE} className="mt-2">
          <TocLinks sections={sections} activeId={activeId} />
        </nav>
      </details>
    </>
  );
}
