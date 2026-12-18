'use client';

import { useState } from 'react';

import { Skeleton } from '@/components/ui/Skeleton';

import type { PlayerControl } from '../../hooks/useVimeoPlayer';

type LessonVideoProps = {
  embedUrl: string;
  /** Names the frame: "6.2 The 10-minute walk after meals". */
  title: string;
  /** The plate on the video, e.g. "Free preview · 1.1 Welcome". */
  label: string;
  control: PlayerControl;
};

/**
 * Vimeo's player in a frame (its controls and captions are Vimeo's own). The address comes from
 * the API only for people allowed to watch, and the video only plays on our site.
 */
export function LessonVideo({ embedUrl, title, label, control }: LessonVideoProps) {
  const [loadedUrl, setLoadedUrl] = useState<string>();
  const { attachFrame } = control;

  return (
    <div className="relative aspect-video overflow-hidden rounded-lg bg-brand-deep">
      <iframe
        key={embedUrl}
        ref={attachFrame}
        src={embedUrl}
        title={title}
        allow="autoplay; fullscreen; picture-in-picture"
        allowFullScreen
        onLoad={() => setLoadedUrl(embedUrl)}
        className="absolute inset-0 size-full"
      />
      {loadedUrl !== embedUrl && (
        <Skeleton tone="brand" className="absolute inset-0 rounded-none" />
      )}
      <p className="pointer-events-none absolute top-4 left-4 max-w-[calc(100%-2rem)] truncate rounded-md bg-brand-deep/90 px-3 py-1 text-caption font-semibold text-on-brand">
        {label}
      </p>
    </div>
  );
}
