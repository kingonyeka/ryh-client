'use client';

import { useRef, useState } from 'react';

import { getErrorCode, RATE_LIMITED } from '@/lib/api-client';

import { uploadAttachment } from '../api';

export const MAX_FILES = 5;
const MAX_MB = 10;
const MAX_BYTES = MAX_MB * 1024 * 1024;
const FILE_TYPES = ['application/pdf', 'image/png', 'image/jpeg'];
export const ACCEPTED_FILES = '.pdf,.png,.jpg,.jpeg';

const WRONG_TYPE = 'Only PDF, PNG and JPG files can be sent.';
const TOO_LARGE = `Files can be up to ${MAX_MB} MB.`;
const UPLOAD_ERRORS: Record<string, string> = {
  file_type_not_allowed: WRONG_TYPE,
  file_too_large: TOO_LARGE,
  file_rejected: "This file didn't pass our safety check, so it can't be sent.",
  scan_unavailable: "We couldn't check this file just now. Please add it again in a minute.",
  [RATE_LIMITED]: 'Too many files at once. Please wait a minute and add it again.',
};

export type DraftFile = {
  key: number;
  name: string;
  status: 'uploading' | 'ready' | 'failed';
  /** From the API, once uploaded. */
  id?: string;
  error?: string;
};

function problemWith(file: File) {
  if (!FILE_TYPES.includes(file.type)) return WRONG_TYPE;
  return file.size > MAX_BYTES ? TOO_LARGE : undefined;
}

/** The files on a message being written: each one uploads as soon as it's added. */
export function useAttachments() {
  const [files, setFiles] = useState<DraftFile[]>([]);
  const nextKey = useRef(0);
  // A failed file isn't sent, so it doesn't take a place.
  const room = MAX_FILES - files.filter(({ status }) => status !== 'failed').length;

  const update = (key: number, change: Partial<DraftFile>) =>
    setFiles((list) => list.map((file) => (file.key === key ? { ...file, ...change } : file)));

  async function upload(key: number, file: File) {
    try {
      const { id } = await uploadAttachment(file);
      update(key, { status: 'ready', id });
    } catch (error) {
      const code = getErrorCode(error);
      update(key, {
        status: 'failed',
        error: (code && UPLOAD_ERRORS[code]) ?? "This file didn't upload. Please add it again.",
      });
    }
  }

  function add(chosen: readonly File[]) {
    const added = chosen.slice(0, room).map((file) => {
      nextKey.current += 1;
      return { key: nextKey.current, file, error: problemWith(file) };
    });
    setFiles((list) => [
      ...list.filter(({ status }) => status !== 'failed'),
      ...added.map(({ key, file, error }) => ({
        key,
        name: file.name,
        status: error ? ('failed' as const) : ('uploading' as const),
        error,
      })),
    ]);
    for (const { key, file, error } of added) if (!error) void upload(key, file);
  }

  return {
    files,
    isFull: room <= 0,
    isUploading: files.some(({ status }) => status === 'uploading'),
    /** The uploaded ones' ids, to send with the message. */
    ids: files.flatMap(({ id }) => (id ? [id] : [])),
    add,
    remove: (key: number) => setFiles((list) => list.filter((file) => file.key !== key)),
    clear: () => setFiles([]),
  };
}

export type Attachments = ReturnType<typeof useAttachments>;
