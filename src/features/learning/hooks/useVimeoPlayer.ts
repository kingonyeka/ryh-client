'use client';

import type Player from '@vimeo/player';
import { useCallback, useEffect, useRef, useState } from 'react';

export type PlayerEvents = {
  /** Several times a second while it plays. */
  onTime?: (seconds: number) => void;
  onPause?: (seconds: number) => void;
  onEnded?: (seconds: number) => void;
};

/**
 * Connects to Vimeo's player in an iframe the page renders (@vimeo/player, approved 2026-12-18).
 * The library loads only here, in the browser. `time` is the whole second it's at, for the notes'
 * timestamps and the transcript's current line (`startAt` until it plays); `seek` jumps there and
 * plays.
 */
export function useVimeoPlayer(events: PlayerEvents = {}, startAt = 0) {
  const [frame, setFrame] = useState<HTMLIFrameElement | null>(null);
  const player = useRef<Player | null>(null);
  const latest = useRef(events);
  const [time, setTime] = useState(startAt);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    latest.current = events;
  });

  useEffect(() => {
    if (!frame) return undefined;
    let isActive = true;
    let attached: Player | null = null;

    void import('@vimeo/player').then(({ default: VimeoPlayer }) => {
      if (!isActive) return;
      attached = new VimeoPlayer(frame);
      player.current = attached;
      setIsReady(true);
      attached.on('timeupdate', ({ seconds }: { seconds: number }) => {
        setTime(Math.floor(seconds));
        latest.current.onTime?.(seconds);
      });
      attached.on('pause', ({ seconds }: { seconds: number }) => latest.current.onPause?.(seconds));
      attached.on('ended', ({ seconds }: { seconds: number }) => latest.current.onEnded?.(seconds));
    });

    return () => {
      isActive = false;
      // React owns the iframe: only the listeners go (destroy() would remove it).
      attached?.off('timeupdate');
      attached?.off('pause');
      attached?.off('ended');
      player.current = null;
      setIsReady(false);
    };
  }, [frame]);

  const seek = useCallback((seconds: number) => {
    const current = player.current;
    if (!current) return;
    // A browser may refuse to play without a tap; the jump still happens.
    void current
      .setCurrentTime(seconds)
      .then(() => current.play())
      .catch(() => undefined);
    setTime(Math.floor(seconds));
  }, []);

  return { attachFrame: setFrame, time, isReady, seek };
}

export type PlayerControl = ReturnType<typeof useVimeoPlayer>;
