'use client';

import { useEffect, useId, useRef, useState } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { CloseIcon } from '@/components/ui/icons';
import { getErrorCode } from '@/lib/api-client';
import type { Account } from '@/lib/auth';
import { describeRateLimit } from '@/lib/rate-limit';

import { PHOTO_REMOVED_TOAST, PHOTO_UPDATED_TOAST, type PhotoToast } from '../constants';
import { PhotoReadError } from '../crop-photo';
import { usePhotoCrop } from '../hooks/usePhotoCrop';
import { useRemovePhoto, useUploadPhoto } from '../hooks/useProfilePhoto';
import { checkPhotoFile } from '../photo-file';
import { PhotoCropper } from './PhotoCropper';
import { PhotoDropzone } from './PhotoDropzone';

const PREVIEW_SIZE = '176px';
const TRY_AGAIN = 'Please check your connection and try again.';

type Problem = { title: string; body?: string };

const UNREADABLE: Problem = { title: "We couldn't read that photo", body: 'Try a JPG or PNG.' };

function describeUploadError(error: unknown): Problem {
  if (error instanceof PhotoReadError) return UNREADABLE;
  switch (getErrorCode(error)) {
    case 'photo_too_large':
      return { title: 'Choose a photo under 5 MB.' };
    case 'photo_unsupported':
      return { title: 'Choose a JPG, PNG or HEIC photo.' };
  }
  return describeRateLimit(error) ?? { title: "We couldn't save your photo", body: TRY_AGAIN };
}

type PhotoDialogProps = {
  account: Account;
  isOpen: boolean;
  onClose: () => void;
  /** After a save or removal; the caller closes the dialog and says so. */
  onDone: (toast: PhotoToast) => void;
};

/** PF·01: choose a new profile photo, preview it in the circle, and save or remove it. */
export function PhotoDialog({ isOpen, onClose, ...props }: PhotoDialogProps) {
  const headingId = useId();

  return (
    <Dialog isOpen={isOpen} onClose={onClose} labelledBy={headingId}>
      <PhotoEditor headingId={headingId} onClose={onClose} {...props} />
    </Dialog>
  );
}

type PhotoEditorProps = Omit<PhotoDialogProps, 'isOpen'> & { headingId: string };

function PhotoEditor({ account, headingId, onClose, onDone }: PhotoEditorProps) {
  const upload = useUploadPhoto();
  const remove = useRemovePhoto();
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string>();
  const previewUrlRef = useRef<string | null>(null);
  const cropState = usePhotoCrop(previewUrl);
  const isBusy = upload.isPending || remove.isPending;

  // The preview's object URL is released when the dialog closes.
  useEffect(() => () => revokePreview(), []);

  function revokePreview() {
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    previewUrlRef.current = null;
  }

  function handleChoose(chosen: File) {
    upload.reset();
    remove.reset();
    const problem = checkPhotoFile(chosen);
    setFileError(problem);
    if (problem) return;
    revokePreview();
    previewUrlRef.current = URL.createObjectURL(chosen);
    setPreviewUrl(previewUrlRef.current);
    setFile(chosen);
  }

  function handleSave() {
    if (file)
      upload.mutate(
        { file, crop: cropState.crop },
        { onSuccess: () => onDone(PHOTO_UPDATED_TOAST) },
      );
  }

  function handleRemove() {
    remove.mutate(undefined, { onSuccess: () => onDone(PHOTO_REMOVED_TOAST) });
  }

  const problem: Problem | undefined = fileError
    ? { title: fileError }
    : cropState.isUnreadable
      ? UNREADABLE
      : upload.isError
        ? describeUploadError(upload.error)
        : remove.isError
          ? (describeRateLimit(remove.error) ?? {
              title: "We couldn't remove your photo",
              body: TRY_AGAIN,
            })
          : undefined;

  return (
    <div className="p-6 md:px-8 md:pt-8 md:pb-7">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 id={headingId} className="text-h3 font-bold text-heading md:text-h2">
            Update your profile photo
          </h2>
          <p className="text-body text-muted">Dr. Dieter and your care team will see this photo.</p>
        </div>
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="flex size-9 shrink-0 items-center justify-center rounded-md border border-border-field text-foreground hover:bg-action-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          <CloseIcon className="size-4" />
        </button>
      </div>

      <div className="mt-4 flex flex-col items-center rounded-lg bg-surface py-6">
        {previewUrl && !cropState.isUnreadable ? (
          <PhotoCropper src={previewUrl} cropState={cropState} />
        ) : (
          <Avatar
            fullName={account.fullName}
            src={account.avatarUrl}
            sizes={PREVIEW_SIZE}
            className="size-44 border-8 border-background text-display"
          />
        )}
      </div>

      <PhotoDropzone onChoose={handleChoose} isDisabled={isBusy} className="mt-5" />

      {problem && (
        <Alert tone="error" title={problem.title} className="mt-5">
          {problem.body}
        </Alert>
      )}

      <div className="mt-5 flex flex-col gap-4 md:flex-row md:items-center">
        {account.avatarUrl && (
          <button
            type="button"
            onClick={handleRemove}
            disabled={isBusy}
            aria-busy={remove.isPending || undefined}
            className="self-start rounded-md text-body font-bold text-error-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed md:mr-auto"
          >
            Remove photo
          </button>
        )}
        <Button variant="tertiary" size="md" onClick={onClose} className="md:ml-auto">
          Cancel
        </Button>
        <Button
          size="md"
          onClick={handleSave}
          // Not until the chosen photo has loaded in the cropper.
          disabled={!cropState.image || remove.isPending}
          isLoading={upload.isPending}
          loadingLabel="Saving photo…"
          className="px-6"
        >
          Save photo
        </Button>
      </div>
    </div>
  );
}
