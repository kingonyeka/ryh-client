'use client';

import { useEffect, useId, useLayoutEffect, useRef, useState, type SyntheticEvent } from 'react';

import { Button } from '@/components/ui/Button';
import { CloseSquareIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

import type { tourSteps } from '../content';
import { useHighlight } from '../hooks/useHighlight';
import { placeCard, RING_GAP, type Box, type Placement } from '../place-card';

/** The white ring and its glow, then the dimmed page around the element. */
const HIGHLIGHT_SHADOW = [
  '0 0 0 3px var(--color-white)',
  '0 0 24px 8px color-mix(in oklab, var(--color-white) 50%, transparent)',
  '0 0 0 200vmax color-mix(in oklab, var(--color-navy-900) 80%, transparent)',
].join(', ');

const SKIP_CLASSES =
  'press items-center gap-2 text-caption font-semibold text-heading focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

function Highlight({ box }: { box: Box }) {
  return (
    <div
      aria-hidden="true"
      data-testid="tour-highlight"
      className="pointer-events-none fixed rounded-2xl"
      style={{
        top: box.top - RING_GAP,
        left: box.left - RING_GAP,
        width: box.width + 2 * RING_GAP,
        height: box.height + 2 * RING_GAP,
        boxShadow: HIGHLIGHT_SHADOW,
      }}
    />
  );
}

/** The dashed line from the element to the card: straight, or a soft curve sideways. */
function Line({ from: [x1, y1], to: [x2, y2] }: NonNullable<Placement['line']>) {
  const middle = (x1 + x2) / 2;
  return (
    <svg aria-hidden="true" className="pointer-events-none fixed inset-0 size-full text-white">
      <path
        d={`M ${x1} ${y1} C ${middle} ${y1}, ${middle} ${y2}, ${x2} ${y2}`}
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeDasharray="6 5"
      />
    </svg>
  );
}

function Progress({ index, count }: { index: number; count: number }) {
  return (
    <span aria-hidden="true" className="flex items-center gap-1">
      {Array.from({ length: count }, (_, step) => (
        <span
          key={step}
          className={cn(
            'h-1.5 rounded-full',
            step === index ? 'w-5' : 'w-1.5',
            step <= index ? 'bg-primary' : 'bg-navy-100',
          )}
        />
      ))}
    </span>
  );
}

const screenSize = () => ({ width: window.innerWidth, height: window.innerHeight });

type TourStepProps = {
  step: ReturnType<typeof tourSteps>[number];
  index: number;
  count: number;
  onNext: () => void;
  /** Not on the first step. */
  onBack?: () => void;
  onSkip: () => void;
};

/** TR·01 to TR·05: lights up part of the page and says what it's for. */
export function TourStep({ step, index, count, onNext, onBack, onSkip }: TourStepProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const box = useHighlight(step.targets);
  const [placement, setPlacement] = useState<Placement>();
  const { icon: Icon, eyebrow, title, body } = step;

  // A modal dialog the size of the screen: the page behind can't be clicked or tabbed to.
  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  useLayoutEffect(() => {
    const card = cardRef.current;
    // istanbul ignore next -- the ref is always set once mounted.
    if (!card) return;
    const { offsetWidth: width, offsetHeight: height } = card;
    setPlacement(placeCard(box, { width, height }, screenSize()));
  }, [box, step]);

  function handleCancel(event: SyntheticEvent) {
    event.preventDefault();
    onSkip();
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={handleCancel}
      className={cn(
        'fixed inset-0 m-0 size-full max-h-none max-w-none overflow-hidden bg-transparent backdrop:bg-transparent',
        !box && 'bg-brand-deep/80',
      )}
    >
      {box && <Highlight box={box} />}
      {placement?.line && <Line {...placement.line} />}
      <div
        ref={cardRef}
        style={{ top: placement?.top, left: placement?.left }}
        className={cn(
          'fixed flex w-95 max-w-[calc(100vw-2rem)] flex-col rounded-2xl bg-background p-5 shadow-overlay lg:min-h-75 lg:pb-12',
          !placement && 'invisible',
        )}
      >
        <div aria-live="polite">
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent-subtle text-accent"
            >
              <Icon />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-eyebrow tracking-wide text-accent uppercase">{eyebrow}</p>
              <p className="text-eyebrow font-normal text-muted">
                Step {index + 1} of {count}
              </p>
            </div>
          </div>
          <h2 id={titleId} className="mt-4 text-body-lg font-semibold text-heading">
            {title}
          </h2>
          <p className="mt-2 text-body-sm text-muted">{body}</p>
        </div>
        <div className="mt-auto flex items-center justify-between gap-3 pt-6">
          <Progress index={index} count={count} />
          <div className="flex gap-2">
            {onBack && (
              <Button variant="tertiary" size="sm" className="text-label" onClick={onBack}>
                Back
              </Button>
            )}
            <Button size="sm" className="text-label" onClick={onNext}>
              {index === count - 1 ? 'Finish' : 'Next'}
            </Button>
          </div>
        </div>
        <button
          type="button"
          onClick={onSkip}
          className={cn(
            SKIP_CLASSES,
            // In the card on small screens, a pill in the corner from 1200px (as drawn).
            'absolute top-4 right-4 flex h-11 rounded-md px-2 lg:fixed lg:top-auto lg:right-6 lg:bottom-6 lg:h-9 lg:rounded-full lg:bg-background lg:px-3.5 lg:shadow-raised',
          )}
        >
          Skip tour
          <CloseSquareIcon className="size-4" />
        </button>
      </div>
    </dialog>
  );
}
