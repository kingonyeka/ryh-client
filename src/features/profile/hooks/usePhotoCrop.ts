'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';

import { CENTRED_CROP, loadImage, MAX_ZOOM, MIN_ZOOM } from '../crop-photo';

/**
 * Inside diameter of the crop circle at the design size (PhotoCropper's `size-44` less its ring),
 * used until the circle has been measured. It grows on large screens, so it's measured.
 */
export const CROP_CIRCLE_PX = 160;
/** How far one arrow-key press moves the photo, in CSS pixels. */
export const KEY_STEP_PX = 8;

const KEY_MOVES: Record<string, [number, number]> = {
  ArrowLeft: [-KEY_STEP_PX, 0],
  ArrowRight: [KEY_STEP_PX, 0],
  ArrowUp: [0, -KEY_STEP_PX],
  ArrowDown: [0, KEY_STEP_PX],
};

type PhotoSize = { width: number; height: number };
/** `size: null` means the browser couldn't decode the photo. */
type Loaded = { url: string; size: PhotoSize | null };

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/**
 * The photo drawn so its short side fills the circle at zoom 1. `maxX`/`maxY` are how far it can
 * move from the centre, in CSS pixels, before an edge shows inside the circle.
 */
function layout({ width, height }: PhotoSize, zoom: number, circlePx: number) {
  const scale = circlePx / Math.min(width, height);
  const drawnWidth = width * scale;
  const drawnHeight = height * scale;
  return {
    drawnWidth,
    drawnHeight,
    maxX: (drawnWidth * zoom - circlePx) / 2,
    maxY: (drawnHeight * zoom - circlePx) / 2,
  };
}

// Offsets are stored as a share of the allowed movement, so changing the zoom can never uncover
// the circle.
function shift(share: number, px: number, maxPx: number) {
  return maxPx > 0 ? clamp(share + px / maxPx, -1, 1) : 0;
}

/**
 * Crop state for the chosen photo: drag (pointer) or arrow keys to move it, and a zoom value for
 * the slider. Starts centred at zoom 1 for every new photo.
 */
export function usePhotoCrop(previewUrl: string | null) {
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [measuredPx, setMeasuredPx] = useState(0);
  const circlePx = measuredPx || CROP_CIRCLE_PX;
  const [crop, setCrop] = useState(CENTRED_CROP);
  const [cropUrl, setCropUrl] = useState(previewUrl);
  const lastPointer = useRef<{ x: number; y: number } | null>(null);

  if (cropUrl !== previewUrl) {
    setCropUrl(previewUrl);
    setCrop(CENTRED_CROP);
  }

  // The natural size is needed to draw and clamp the photo.
  useEffect(() => {
    if (!previewUrl) return;
    let isCurrent = true;
    loadImage(previewUrl).then(
      (image) => {
        if (isCurrent) {
          setLoaded({
            url: previewUrl,
            size: { width: image.naturalWidth, height: image.naturalHeight },
          });
        }
      },
      () => {
        if (isCurrent) setLoaded({ url: previewUrl, size: null });
      },
    );
    return () => {
      isCurrent = false;
    };
  }, [previewUrl]);

  // The circle is sized in rem, so its pixel size follows the root font size (large screens).
  const circleRef = useCallback((node: HTMLElement | null) => {
    if (!node) return;
    const measure = () => setMeasuredPx(node.clientWidth);
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const current = previewUrl && loaded?.url === previewUrl ? loaded : null;
  const size = current?.size ?? null;
  const view = size ? layout(size, crop.zoom, circlePx) : null;

  function moveBy(dx: number, dy: number) {
    if (!size) return;
    setCrop((previous) => {
      const { maxX, maxY } = layout(size, previous.zoom, circlePx);
      return { ...previous, x: shift(previous.x, dx, maxX), y: shift(previous.y, dy, maxY) };
    });
  }

  function setZoom(zoom: number) {
    setCrop((previous) => ({ ...previous, zoom: clamp(zoom, MIN_ZOOM, MAX_ZOOM) }));
  }

  function handlePointerDown(event: PointerEvent<HTMLElement>) {
    if (!size) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    lastPointer.current = { x: event.clientX, y: event.clientY };
  }

  function handlePointerMove(event: PointerEvent<HTMLElement>) {
    const last = lastPointer.current;
    if (!last) return;
    moveBy(event.clientX - last.x, event.clientY - last.y);
    lastPointer.current = { x: event.clientX, y: event.clientY };
  }

  function handlePointerEnd() {
    lastPointer.current = null;
  }

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    const move = KEY_MOVES[event.key];
    if (!move) return;
    event.preventDefault();
    moveBy(...move);
  }

  return {
    crop,
    setZoom,
    /** Null until the photo has loaded, and if it couldn't be read. */
    image: view && {
      width: view.drawnWidth,
      height: view.drawnHeight,
      offsetX: crop.x * view.maxX,
      offsetY: crop.y * view.maxY,
    },
    isUnreadable: current?.size === null,
    /** Goes on the crop circle, so drags and the drawn size match its real size. */
    circleRef,
    handlers: {
      onPointerDown: handlePointerDown,
      onPointerMove: handlePointerMove,
      onPointerUp: handlePointerEnd,
      onPointerCancel: handlePointerEnd,
      onKeyDown: handleKeyDown,
    },
  };
}

export type PhotoCropState = ReturnType<typeof usePhotoCrop>;
