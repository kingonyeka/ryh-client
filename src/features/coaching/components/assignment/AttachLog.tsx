'use client';

import type { UseMutationResult } from '@tanstack/react-query';
import { useState, type DragEvent } from 'react';

import { DocumentIcon, SpinnerIcon, UploadIcon, XCircleIcon } from '@/components/ui/icons';
import type { ProgramFile } from '@/features/enrollment';
import { getErrorCode } from '@/lib/api-client';
import { cn } from '@/lib/utils';

import { fileSize } from '../../format';

const MAX_FILES = 5;
const MAX_BYTES = 10 * 1024 * 1024;
const ACCEPTED = '.pdf,.png,.jpg,.jpeg';
const KINDS = new Set(['application/pdf', 'image/png', 'image/jpeg']);

const ERRORS: Record<string, string> = {
  file_type_not_allowed: 'Only PDF, JPG or PNG files can be attached.',
  file_too_large: 'Files can be up to 10 MB.',
  too_many_files: `Up to ${MAX_FILES} files per assignment.`,
};
const UPLOAD_FAILED = "We couldn't upload this file. Please try again.";

type Upload = { file: File; idempotencyKey: string };

type AttachLogProps = {
  files: readonly ProgramFile[];
  upload: UseMutationResult<ProgramFile, Error, Upload>;
  remove: UseMutationResult<void, Error, string>;
};

/** What's wrong with a file before it's sent, if anything. */
function problemWith(file: File) {
  if (!KINDS.has(file.type)) return ERRORS.file_type_not_allowed;
  if (file.size > MAX_BYTES) return ERRORS.file_too_large;
  return undefined;
}

/** "Attach your log" (MT·08): drop or browse, then the files with "uploaded" or what went wrong. */
export function AttachLog({ files, upload, remove }: AttachLogProps) {
  const [sending, setSending] = useState<string[]>([]);
  const [problems, setProblems] = useState<{ name: string; message: string }[]>([]);
  const [isOver, setIsOver] = useState(false);
  const isFull = files.length + sending.length >= MAX_FILES;

  async function add(picked: File[]) {
    setProblems([]);
    let room = MAX_FILES - files.length - sending.length;
    for (const file of picked) {
      const problem = room <= 0 ? ERRORS.too_many_files : problemWith(file);
      if (problem) {
        setProblems((list) => [...list, { name: file.name, message: problem }]);
        continue;
      }
      room -= 1;
      setSending((list) => [...list, file.name]);
      try {
        await upload.mutateAsync({ file, idempotencyKey: crypto.randomUUID() });
      } catch (error) {
        const message = ERRORS[getErrorCode(error) ?? ''] ?? UPLOAD_FAILED;
        setProblems((list) => [...list, { name: file.name, message }]);
      } finally {
        setSending((list) => list.filter((name) => name !== file.name));
      }
    }
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setIsOver(false);
    if (!isFull) void add(Array.from(event.dataTransfer.files));
  }

  return (
    <div className="mt-6">
      <h3 className="text-body font-semibold text-heading">Attach your log</h3>
      <label
        onDragOver={(event) => {
          event.preventDefault();
          setIsOver(true);
        }}
        onDragLeave={() => setIsOver(false)}
        onDrop={handleDrop}
        className={cn(
          'mt-3 flex flex-col items-center rounded-lg border border-dashed border-border-field px-6 py-8 text-center',
          'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus',
          isOver && 'border-primary bg-orange-50',
          isFull && 'cursor-not-allowed opacity-60',
        )}
      >
        <UploadIcon className="size-6 text-accent" />
        <span className="mt-3 text-body font-semibold text-heading">
          Drag a file here or browse
        </span>
        <span className="mt-2 text-caption text-muted">
          PDF, JPG or PNG · up to 10 MB · photos of handwritten notes are fine
        </span>
        <input
          type="file"
          multiple
          accept={ACCEPTED}
          disabled={isFull}
          onChange={(event) => {
            void add(Array.from(event.target.files ?? []));
            event.target.value = '';
          }}
          className="sr-only"
        />
      </label>
      {problems.length > 0 && (
        <ul role="alert" className="mt-3 flex flex-col gap-1 text-caption text-error-strong">
          {problems.map(({ name, message }) => (
            <li key={`${name}-${message}`}>
              {name}: {message}
            </li>
          ))}
        </ul>
      )}
      <ul className="mt-4 flex flex-col gap-3">
        {files.map((file) => (
          <li
            key={file.id}
            className="flex items-center gap-3 rounded-lg border border-border px-4 py-3"
          >
            <DocumentIcon className="size-5 text-success-strong" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-body font-semibold text-heading">{file.name}</p>
              <p className="text-caption text-success-strong">{fileSize(file.bytes)} · uploaded</p>
            </div>
            <button
              type="button"
              aria-label={`Remove ${file.name}`}
              disabled={remove.isPending}
              onClick={() => remove.mutate(file.id)}
              className="press rounded-full text-muted hover:text-heading focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              <XCircleIcon className="size-5" />
            </button>
          </li>
        ))}
        {sending.map((name) => (
          <li
            key={name}
            className="flex items-center gap-3 rounded-lg border border-border px-4 py-3"
          >
            <SpinnerIcon className="size-5 animate-spin text-muted" />
            <p className="min-w-0 flex-1 truncate text-body text-muted">{name} · uploading…</p>
          </li>
        ))}
      </ul>
      {remove.isError && (
        <p role="alert" className="mt-2 text-caption text-error-strong">
          We couldn&apos;t remove that file. Please try again.
        </p>
      )}
    </div>
  );
}
