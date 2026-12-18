'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';

import {
  getClass,
  getClassTranscript,
  joinClass,
  playReplay,
  rateClass,
  saveReplayProgress,
  type ClassJoin,
} from '@/features/enrollment';

import { CLASS_CONNECTING, openClass, type ClassCall, type ClassMedia } from '../class-call';

const SAVE_EVERY_SECONDS = 15;
const classKey = (sessionId: string) => ['coaching', 'class', sessionId] as const;

/** The class lobby (MT·05) and the ended page (MT·07). */
export function useClassLobby(sessionId: string, isEnabled = true) {
  return useQuery({
    queryKey: classKey(sessionId),
    queryFn: () => getClass(sessionId),
    enabled: isEnabled,
  });
}

/** "Join class": the room and their token. */
export function useJoinClass(sessionId: string) {
  return useMutation({ mutationFn: (name: string) => joinClass(sessionId, name) });
}

/** "How useful was tonight's class?" */
export function useRateClass(sessionId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (rating: number) => rateClass(sessionId, rating),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: classKey(sessionId) }),
  });
}

const noSubscription = () => () => undefined;
const getConnecting = () => CLASS_CONNECTING;

/** Opens the class with what "Join class" gave, and leaves it when the screen goes. */
export function useClassCall(join: ClassJoin, media: ClassMedia) {
  const [startWith] = useState(media);
  const [call, setCall] = useState<ClassCall>();
  const [error, setError] = useState<unknown>();

  useEffect(() => {
    let isGone = false;
    let opened: ClassCall | undefined;
    openClass(join, startWith)
      .then((next) => {
        if (isGone) return void next.close();
        opened = next;
        setCall(next);
      })
      .catch((reason: unknown) => {
        if (!isGone) setError(reason);
      });
    return () => {
      isGone = true;
      void opened?.close();
    };
  }, [join, startWith]);

  const state = useSyncExternalStore(
    call?.subscribe ?? noSubscription,
    call?.getState ?? getConnecting,
    getConnecting,
  );
  return { call, state, error };
}

/** "Watch replay": the player, where they left off, the slides. */
export function useReplay(sessionId: string, isEnabled: boolean) {
  return useQuery({
    queryKey: [...classKey(sessionId), 'replay'],
    queryFn: () => playReplay(sessionId),
    enabled: isEnabled,
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  });
}

export function useClassTranscript(sessionId: string, isEnabled: boolean) {
  return useQuery({
    queryKey: [...classKey(sessionId), 'transcript'],
    queryFn: () => getClassTranscript(sessionId),
    enabled: isEnabled,
  });
}

/** Saves where they are every 15 seconds of watching, and on pause and at the end. */
export function useReplayProgress(sessionId: string) {
  const queryClient = useQueryClient();
  const lastSaved = useRef<number | null>(null);
  const save = useMutation({
    mutationFn: (seconds: number) => saveReplayProgress(sessionId, Math.floor(seconds)),
    // The Replays tab shows what's watched.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['coaching', 'enrolment'] }),
  });

  function saveAt(seconds: number) {
    lastSaved.current = seconds;
    save.mutate(seconds);
  }

  return {
    onTime(seconds: number) {
      if (lastSaved.current === null) lastSaved.current = seconds;
      else if (Math.abs(seconds - lastSaved.current) >= SAVE_EVERY_SECONDS) saveAt(seconds);
    },
    onPause: saveAt,
    onEnded: saveAt,
  };
}
