'use client';

import { useId, useRef, type ChangeEvent, type DragEvent } from 'react';

import { Button } from '@/components/ui/Button';
import { UploadIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

import { PHOTO_ACCEPT } from '../photo-file';

type PhotoDropzoneProps = {
  onChoose: (file: File) => void;
  isDisabled?: boolean;
  className?: string;
};

/** PF·01 "Drop a new photo here, or browse": drag a file in, or pick one with Browse. */
export function PhotoDropzone({ onChoose, isDisabled = false, className }: PhotoDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const hintId = useId();

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) onChoose(file);
    // Choosing the same file again should still count as a choice.
    event.target.value = '';
  }

  // Allows dropping: browsers refuse a drop unless dragover is cancelled.
  function handleDragOver(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    const file = event.dataTransfer.files[0];
    if (file && !isDisabled) onChoose(file);
  }

  return (
    <div
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      className={cn(
        'flex items-center gap-4 rounded-lg border border-dashed border-subtle p-4',
        className,
      )}
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-accent-subtle text-primary">
        <UploadIcon className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-label font-bold text-heading">Drop a new photo here, or browse</p>
        <p id={hintId} className="text-caption text-muted">
          JPG, PNG or HEIC · up to 5 MB · square works best
        </p>
      </div>
      <Button
        variant="secondary"
        size="sm"
        aria-describedby={hintId}
        disabled={isDisabled}
        onClick={() => inputRef.current?.click()}
      >
        Browse
      </Button>
      <input
        ref={inputRef}
        type="file"
        accept={PHOTO_ACCEPT}
        aria-label="Choose a photo"
        tabIndex={-1}
        className="hidden"
        onChange={handleChange}
      />
    </div>
  );
}
