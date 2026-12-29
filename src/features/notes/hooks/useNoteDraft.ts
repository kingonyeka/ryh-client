'use client';

import { useEffect, useRef, useState } from 'react';

import { useToast } from '@/components/ui/ToastProvider';

import type { SessionTarget } from '../types';
import { useNoteChanges } from './useNoteChanges';

/**
 * A note being written during a consultation, class or recording. Nothing typed is lost: if the
 * call ends or they leave the page first, it's saved. It's never kept in the browser.
 */
export function useNoteDraft(target: SessionTarget, videoTime: number | undefined) {
  const toast = useToast();
  const { add } = useNoteChanges();
  const [draft, setDraft] = useState('');
  // The moment it's about: when they start writing, not when they save.
  const [at, setAt] = useState<number>();
  const body = draft.trim();

  async function send() {
    const timed = target.kind === 'class' && at !== undefined ? { ...target, at } : target;
    try {
      await add.mutateAsync({ target: timed, body });
      return true;
    } catch {
      toast.show({
        title: "Your note wasn't saved",
        description: 'Please check your connection and try again.',
      });
      return false;
    }
  }

  function clear() {
    setDraft('');
    setAt(undefined);
  }

  const saveOnLeave = useRef<() => Promise<void>>(undefined);
  useEffect(() => {
    saveOnLeave.current = async () => {
      if (!body || add.isPending) return;
      if (await send())
        toast.show({ title: 'Your note was saved', description: "It's in My notes." });
    };
  });
  useEffect(() => () => void saveOnLeave.current?.(), []);

  return {
    draft,
    time: at ?? videoTime,
    isSaving: add.isPending,
    change(text: string) {
      setDraft(text);
      if (!text) setAt(undefined);
      else if (!draft) setAt(videoTime);
    },
    clear,
    async save() {
      if (await send()) clear();
    },
  };
}
