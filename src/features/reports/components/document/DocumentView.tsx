'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';

import { ChevronDownIcon, MinusIcon, PlusIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

import { useCurrentPage } from '../../hooks/useCurrentPage';
import type { ReportFile } from '../../hooks/useReportFile';
import { PRINT_PARAM } from '../../links';
import { ReportBar } from '../ReportBar';
import { Sheet } from './Sheet';

const ZOOM_STEPS = [50, 75, 100, 125, 150] as const;
const ACTUAL_SIZE = ZOOM_STEPS.indexOf(100);
const PERCENT = 100;
const THUMB_LINES = ['w-2/3', 'w-full', 'w-3/4', 'w-full', 'w-3/5', 'w-full'];

const CONTROL_CLASSES =
  'flex h-full w-10 press items-center justify-center rounded-md text-heading enabled:hover:bg-action-hover disabled:text-subtle focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus';

type ControlProps = {
  label: string;
  isDisabled: boolean;
  onClick: () => void;
  children: ReactNode;
};

function Control({ label, isDisabled, onClick, children }: ControlProps) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={isDisabled}
      onClick={onClick}
      className={CONTROL_CLASSES}
    >
      {children}
    </button>
  );
}

const GROUP_CLASSES =
  'h-10 items-center rounded-md border border-border bg-background text-label text-heading';

export type DocumentInfo = {
  /** "Health assessment summary" */
  kind: string;
  date: string;
  isReviewed: boolean;
  reference?: string | null;
};

type DocumentViewProps = {
  info: DocumentInfo;
  file: ReportFile;
  pages: readonly ReactNode[];
  /** The cards beside the document. */
  panel: ReactNode;
};

/**
 * RP·03, RP·05 and F11·B: the report laid out as pages, with a thumbnail of each, page and zoom
 * controls and a side panel. `?print=1` opens the print window, which prints only the pages.
 */
export function DocumentView({ info, file, pages, panel }: DocumentViewProps) {
  const { page, goTo, sheetRef } = useCurrentPage(pages.length);
  const [zoomStep, setZoomStep] = useState(ACTUAL_SIZE);
  const zoom = ZOOM_STEPS[zoomStep] ?? PERCENT;
  const isPrinting = useSearchParams().has(PRINT_PARAM);

  useEffect(() => {
    if (isPrinting) window.print();
  }, [isPrinting]);

  return (
    <div className="flex min-h-screen flex-col bg-navy-100 print:block print:bg-background">
      <header className="z-20 border-b border-border bg-background px-6 py-4 md:px-8 lg:sticky lg:top-0 print:hidden">
        <ReportBar
          title={info.kind}
          date={info.date}
          isReviewed={info.isReviewed}
          file={file}
          hasIcons
        >
          <div className="hidden gap-3 lg:flex">
            <div role="group" aria-label="Pages" className={cn('flex', GROUP_CLASSES)}>
              <Control label="Previous page" isDisabled={page <= 1} onClick={() => goTo(page - 1)}>
                <ChevronDownIcon className="size-4 rotate-180" />
              </Control>
              <p aria-live="polite" className="min-w-10 text-center font-semibold">
                <span className="sr-only">Page </span>
                {page} / {pages.length}
              </p>
              <Control
                label="Next page"
                isDisabled={page >= pages.length}
                onClick={() => goTo(page + 1)}
              >
                <ChevronDownIcon className="size-4" />
              </Control>
            </div>
            <div role="group" aria-label="Zoom" className={cn('flex', GROUP_CLASSES)}>
              <Control
                label="Zoom out"
                isDisabled={zoomStep === 0}
                onClick={() => setZoomStep((step) => step - 1)}
              >
                <MinusIcon className="size-4" />
              </Control>
              <p aria-live="polite" className="min-w-12 text-center font-semibold">
                {zoom}%
              </p>
              <Control
                label="Zoom in"
                isDisabled={zoomStep === ZOOM_STEPS.length - 1}
                onClick={() => setZoomStep((step) => step + 1)}
              >
                <PlusIcon className="size-4" />
              </Control>
            </div>
          </div>
        </ReportBar>
      </header>

      <div className="flex-1 lg:grid lg:grid-cols-[8.5rem_minmax(0,1fr)_22rem] print:block">
        <nav aria-label="Pages" className="hidden pt-6 pl-6 lg:block print:hidden">
          <ol className="sticky top-24 flex flex-col gap-4">
            {pages.map((_, index) => {
              const number = index + 1;
              const isCurrent = number === page;
              return (
                <li key={number} className="w-22">
                  <button
                    type="button"
                    aria-current={isCurrent ? 'page' : undefined}
                    onClick={() => goTo(number)}
                    className="group w-full press rounded-md text-center text-label font-medium text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus aria-[current]:font-bold aria-[current]:text-heading"
                  >
                    <span
                      aria-hidden="true"
                      className="flex h-28.5 flex-col gap-1 rounded-md border-2 border-transparent bg-background p-3 group-aria-[current]:border-primary"
                    >
                      {THUMB_LINES.map((width, line) => (
                        <span
                          key={line}
                          className={cn(
                            'h-1 rounded-full',
                            width,
                            line === 0 ? 'bg-navy-300' : 'bg-slate-200',
                          )}
                        />
                      ))}
                    </span>
                    <span className="mt-2 block">
                      <span className="sr-only">Page </span>
                      {number}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        <main className="min-w-0 overflow-x-auto px-4 py-6 md:px-8 lg:px-12 print:overflow-visible print:p-0">
          {/* Zoom only has controls from 1200px; phones pinch instead. On paper every page is
              scaled down, so it fits one sheet. */}
          <div
            style={{ '--zoom': zoom / PERCENT } as CSSProperties}
            className="mx-auto flex max-w-200 [zoom:var(--zoom)] flex-col gap-6 lg:mx-0 3xl:mx-auto print:max-w-none print:[zoom:0.75] print:gap-0"
          >
            {pages.map((content, index) => (
              <Sheet
                key={index}
                ref={sheetRef(index)}
                kind={info.kind}
                page={index + 1}
                count={pages.length}
                reference={info.reference}
              >
                {content}
              </Sheet>
            ))}
          </div>
        </main>

        <aside
          aria-label="About this report"
          className="flex flex-col gap-5 border-border bg-background p-6 lg:border-l print:hidden"
        >
          {panel}
        </aside>
      </div>
    </div>
  );
}
