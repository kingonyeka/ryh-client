'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';

import { joinVisit } from '../api';
import { CONNECTING, openCall, type Call, type CallMedia } from '../call';

const noSubscription = () => () => undefined;
const getConnecting = () => CONNECTING;

/**
 * Joins the visit's room as soon as it's shown, and leaves it when it's gone. `media` is how they
 * come in; changes to it afterwards don't matter.
 */
export function useCall(bookingId: string, media: CallMedia) {
  const [startWith] = useState(media);
  const [attempt, setAttempt] = useState(0);
  const [call, setCall] = useState<Call>();
  const [error, setError] = useState<unknown>();

  useEffect(() => {
    let isGone = false;
    let opened: Call | undefined;

    joinVisit(bookingId)
      .then((join) => (isGone ? undefined : openCall(join, startWith)))
      .then((next) => {
        if (!next) return;
        // Left while it was connecting.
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
  }, [bookingId, startWith, attempt]);

  const state = useSyncExternalStore(
    call?.subscribe ?? noSubscription,
    call?.getState ?? getConnecting,
    getConnecting,
  );

  return {
    call,
    state,
    /** The API refused, or couldn't open a room. */
    error,
    retry() {
      setCall(undefined);
      setError(undefined);
      setAttempt((count) => count + 1);
    },
  };
}
