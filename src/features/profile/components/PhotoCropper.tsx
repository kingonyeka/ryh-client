'use client';

import Image from 'next/image';
import { useId } from 'react';

import { MAX_ZOOM, MIN_ZOOM } from '../crop-photo';
import type { PhotoCropState } from '../hooks/usePhotoCrop';

const ZOOM_STEP = 0.01;
const PERCENT = 100;
/** The design leaves a strip of empty track (12px at the design size) before the thumb. */
const THUMB_GAP = '0.75rem';

type PhotoCropperProps = {
  /** A local `blob:` preview of the chosen photo. */
  src: string;
  cropState: PhotoCropState;
};

/** PF·01: the chosen photo in the circle, moved by dragging or arrow keys, with a zoom slider. */
export function PhotoCropper({ src, cropState }: PhotoCropperProps) {
  const hintId = useId();
  const { crop, image, handlers, setZoom, circleRef } = cropState;
  const zoomPercent = ((crop.zoom - MIN_ZOOM) / (MAX_ZOOM - MIN_ZOOM)) * PERCENT;

  return (
    <>
      <div
        role="group"
        aria-label="Photo position"
        aria-describedby={hintId}
        tabIndex={0}
        ref={circleRef}
        {...handlers}
        // 176px with an 8px ring at the design size: the photo shows in the circle inside.
        className="relative size-44 shrink-0 cursor-grab touch-none overflow-hidden rounded-full border-8 border-background bg-surface select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus active:cursor-grabbing"
      >
        {image && (
          <Image
            src={src}
            alt=""
            width={Math.round(image.width)}
            height={Math.round(image.height)}
            unoptimized
            draggable={false}
            className="pointer-events-none absolute top-1/2 left-1/2 max-w-none"
            style={{
              width: image.width,
              height: image.height,
              transform: `translate(-50%, -50%) translate(${image.offsetX}px, ${image.offsetY}px) scale(${crop.zoom})`,
            }}
          />
        )}
        <span id={hintId} className="sr-only">
          Use the arrow keys to move the photo.
        </span>
      </div>

      <div className="mt-6 flex h-2 items-center gap-3 text-body-sm leading-none font-bold text-foreground">
        <span aria-hidden="true">−</span>
        <div className="relative flex h-2 w-60 items-center">
          {/* Invisible, over the drawn track: 24px tall to touch, without taking up the space. */}
          <input
            type="range"
            aria-label="Zoom"
            min={MIN_ZOOM}
            max={MAX_ZOOM}
            step={ZOOM_STEP}
            value={crop.zoom}
            onChange={(event) => setZoom(Number(event.target.value))}
            className="peer absolute inset-x-0 -inset-y-2 z-10 w-full cursor-pointer opacity-0"
          />
          <span className="h-1 w-full rounded-full bg-navy-200 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-focus" />
          <span
            className="absolute left-0 h-1 rounded-full bg-primary"
            style={{ width: `max(0px, calc(${zoomPercent}% - ${THUMB_GAP}))` }}
          />
          <span
            className="absolute h-2 w-0.5 -translate-x-1/2 rounded-full bg-primary"
            style={{ left: `${zoomPercent}%` }}
          />
        </div>
        <span aria-hidden="true">+</span>
      </div>

      <p className="mt-6 text-caption text-muted">Drag to reposition. Use the slider to zoom.</p>
    </>
  );
}
