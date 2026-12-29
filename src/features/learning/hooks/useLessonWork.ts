'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRef } from 'react';

import { saveFile } from '@/lib/save-file';

import {
  addNote,
  completeLesson,
  deleteNote,
  downloadNotes,
  downloadTranscript,
  editNote,
  getNotes,
  getResources,
  getTranscript,
  getWorkbook,
  saveProgress,
} from '../api';
import type { Certificate, Watch } from '../schemas';

/** Save at most this often while a video plays (the API asks for about every 15 seconds). */
export const SAVE_EVERY_SECONDS = 15;

/** Also read by My notes, so a change shows in both. */
export const courseNotesKey = (slug: string) => ['courses', 'notes', slug] as const;

/** Lessons, Learn and Home all show progress: refresh them after it changes. */
function useRefreshProgress() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: ['courses'] });
}

type SaverOptions = {
  isEnabled: boolean;
  onCertificate: (certificate: Certificate) => void;
  /** The real watching time the server has counted so far (it gates "Mark as watched"). */
  onWatch?: (watch: Watch) => void;
};

/**
 * Saves where they are in a video: every 15 seconds while it plays, when it's paused and when it
 * ends. `onCertificate` runs when the last lesson finishes the course.
 */
export function useProgressSaver(
  slug: string,
  lessonId: string,
  { isEnabled, onCertificate, onWatch }: SaverOptions,
) {
  const refresh = useRefreshProgress();
  const lastSaved = useRef<number | null>(null);
  const wasCompleted = useRef(false);
  const save = useMutation({
    mutationFn: (seconds: number) => saveProgress(slug, lessonId, Math.floor(seconds)),
    onSuccess: ({ completed, certificate, watch }) => {
      if (certificate) onCertificate(certificate);
      if (watch) onWatch?.(watch);
      if (completed && !wasCompleted.current) void refresh();
      wasCompleted.current = completed;
    },
  });

  function saveAt(seconds: number) {
    if (!isEnabled) return;
    lastSaved.current = seconds;
    save.mutate(seconds);
  }

  return {
    onTime: (seconds: number) => {
      if (
        lastSaved.current === null ||
        Math.abs(seconds - lastSaved.current) >= SAVE_EVERY_SECONDS
      ) {
        // The first update only marks the start: nothing's been watched yet.
        if (lastSaved.current === null) lastSaved.current = seconds;
        else saveAt(seconds);
      }
    },
    onPause: saveAt,
    onEnded: saveAt,
  };
}

/** "Mark as watched · Next" and "Mark as done". */
export function useCompleteLesson(slug: string, lessonId: string) {
  const refresh = useRefreshProgress();
  return useMutation({
    mutationFn: () => completeLesson(slug, lessonId),
    onSuccess: () => refresh(),
  });
}

/** The member's notes in this course: this lesson's or all of them. */
export function useNotes(slug: string) {
  return useQuery({ queryKey: courseNotesKey(slug), queryFn: () => getNotes(slug) });
}

export function useNoteChanges(slug: string, lessonId: string) {
  const queryClient = useQueryClient();
  const refresh = () => queryClient.invalidateQueries({ queryKey: courseNotesKey(slug) });
  return {
    add: useMutation({
      mutationFn: (note: { body: string; atSeconds?: number }) => addNote(slug, lessonId, note),
      onSuccess: refresh,
    }),
    edit: useMutation({
      mutationFn: ({ id, body }: { id: string; body: string }) => editNote(id, body),
      onSuccess: refresh,
    }),
    remove: useMutation({ mutationFn: deleteNote, onSuccess: refresh }),
  };
}

export function useTranscript(slug: string, lessonId: string, isEnabled: boolean) {
  return useQuery({
    queryKey: ['courses', 'transcript', slug, lessonId],
    queryFn: () => getTranscript(slug, lessonId),
    enabled: isEnabled,
  });
}

export function useResources(slug: string, lessonId: string, isEnabled: boolean) {
  return useQuery({
    queryKey: ['courses', 'resources', slug, lessonId],
    queryFn: () => getResources(slug, lessonId),
    enabled: isEnabled,
  });
}

/** Downloads come with the member's token, so they're fetched and then saved. */
export function useLessonDownloads(slug: string, lessonId: string) {
  const fetchAndSave = async (
    load: () => ReturnType<typeof downloadNotes>,
    fallbackName: string,
  ) => {
    const { blob, filename } = await load();
    saveFile(blob, filename ?? fallbackName);
  };
  return {
    notes: useMutation({
      mutationFn: () => fetchAndSave(() => downloadNotes(slug), `${slug}-notes.txt`),
    }),
    transcript: useMutation({
      mutationFn: () =>
        fetchAndSave(() => downloadTranscript(slug, lessonId), `${slug}-transcript.txt`),
    }),
    // A link that expires: asked for when they want it, then opened.
    workbook: useMutation({ mutationFn: () => getWorkbook(slug) }),
  };
}
