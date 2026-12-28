'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { addNote, courseNotesKey, deleteNote, editNote } from '@/features/learning';
import { ApiError } from '@/lib/api-client';

import {
  addClassNote,
  addMyNote,
  deleteClassNote,
  deleteMyNote,
  editClassNote,
  editMyNote,
} from '../api';
import type { MyNote, NoteSource, NoteTarget } from '../types';
import { CLASS_NOTES_KEY, MY_NOTES_KEY } from './useMyNotes';

const NOT_FOUND = 404;

function create(target: NoteTarget, body: string): Promise<unknown> {
  switch (target.kind) {
    case 'lesson':
      return addNote(target.slug, target.lessonId, { body });
    case 'consultation':
      return addMyNote({ body, bookingId: target.bookingId });
    case 'class':
      return addClassNote(target.sessionId, {
        body,
        ...(target.at !== undefined && { at: target.at }),
      });
    case 'personal':
      return addMyNote({ body });
  }
}

const EDIT: Record<NoteSource, (id: string, body: string) => Promise<unknown>> = {
  courses: editNote,
  consultations: editMyNote,
  classes: editClassNote,
  personal: editMyNote,
};

const REMOVE: Record<NoteSource, (id: string) => Promise<void>> = {
  courses: deleteNote,
  consultations: deleteMyNote,
  classes: deleteClassNote,
  personal: deleteMyNote,
};

function keyOf({ source, slug }: Pick<MyNote, 'source' | 'slug'>) {
  if (source === 'courses') return courseNotesKey(slug ?? '');
  return source === 'classes' ? CLASS_NOTES_KEY : MY_NOTES_KEY;
}

const TARGET_SOURCE = {
  lesson: 'courses',
  consultation: 'consultations',
  class: 'classes',
  personal: 'personal',
} as const;

/** Writing, editing and deleting; each refreshes only the list the note is in. */
export function useNoteChanges() {
  const queryClient = useQueryClient();
  const refresh = (note: Pick<MyNote, 'source' | 'slug'>) =>
    void queryClient.invalidateQueries({ queryKey: keyOf(note) });

  return {
    add: useMutation({
      mutationFn: ({ target, body }: { target: NoteTarget; body: string }) => create(target, body),
      onSuccess: (_result, { target }) =>
        refresh({
          source: TARGET_SOURCE[target.kind],
          slug: target.kind === 'lesson' ? target.slug : undefined,
        }),
    }),
    edit: useMutation({
      mutationFn: ({ note, body }: { note: MyNote; body: string }) =>
        EDIT[note.source](note.id, body),
      onSuccess: (_result, { note }) => refresh(note),
    }),
    remove: useMutation({
      mutationFn: async (note: MyNote) => {
        try {
          await REMOVE[note.source](note.id);
        } catch (error) {
          // Already deleted somewhere else: that's what they asked for.
          if (!(error instanceof ApiError && error.status === NOT_FOUND)) throw error;
        }
      },
      onSuccess: (_result, note) => refresh(note),
    }),
  };
}
