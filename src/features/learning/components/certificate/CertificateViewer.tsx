'use client';

import { useRef, useState } from 'react';

import { MinusIcon, PlusIcon } from '@/components/ui/icons';

import type { Certificate } from '../../schemas';
import { CertificateSheet } from './CertificateSheet';

const ZOOMS = [50, 75, 100, 125, 150] as const;
const DEFAULT_ZOOM = 2;
const PERCENT = 100;
const CONTROL_CLASSES =
  'flex size-9 items-center justify-center rounded-md text-heading press hover:bg-action-hover focus-visible:outline-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-40';
const LINK_CLASSES =
  'rounded-md px-2 py-1 text-body font-bold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-focus';

/** CF·01's grey stage: the certificate, with zoom, full screen and print. */
export function CertificateViewer({ certificate }: { certificate: Certificate }) {
  const stage = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState<number>(DEFAULT_ZOOM);
  const zoom = ZOOMS[step] ?? PERCENT;
  const canFullScreen = typeof document !== 'undefined' && document.fullscreenEnabled;

  return (
    <section
      aria-label="Certificate"
      className="rounded-lg bg-slate-100 p-4 md:p-12 print:bg-transparent print:p-0"
    >
      <div ref={stage} className="overflow-auto bg-slate-100 print:overflow-visible">
        <div
          className="origin-top-left transition-transform motion-reduce:transition-none print:transform-none"
          style={{ transform: `scale(${zoom / PERCENT})`, width: `${PERCENT * (PERCENT / zoom)}%` }}
        >
          <CertificateSheet certificate={certificate} />
        </div>
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-2 print:hidden">
        <button
          type="button"
          aria-label="Zoom out"
          disabled={step === 0}
          onClick={() => setStep(step - 1)}
          className={CONTROL_CLASSES}
        >
          <MinusIcon className="size-4" />
        </button>
        <p aria-live="polite" className="w-14 text-center text-body font-bold text-heading">
          {zoom}%
        </p>
        <button
          type="button"
          aria-label="Zoom in"
          disabled={step === ZOOMS.length - 1}
          onClick={() => setStep(step + 1)}
          className={CONTROL_CLASSES}
        >
          <PlusIcon className="size-4" />
        </button>
        {canFullScreen && (
          <button
            type="button"
            onClick={() => void stage.current?.requestFullscreen()}
            className={LINK_CLASSES}
          >
            Full screen
          </button>
        )}
        <button type="button" onClick={() => window.print()} className={LINK_CLASSES}>
          Print
        </button>
      </div>
    </section>
  );
}
