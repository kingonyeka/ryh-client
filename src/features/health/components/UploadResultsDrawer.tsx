'use client';

import { useId, useRef, useState } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Drawer } from '@/components/ui/Drawer';
import { DocumentIcon, UploadIcon } from '@/components/ui/icons';
import { TextField } from '@/components/ui/TextField';
import { dateKey } from '@/features/progress';

import { ACCEPTED_RESULTS, fileProblem, formatSize } from '../files';
import { useUploadResult } from '../hooks/useHealth';
import type { HealthDocument } from '../schemas';

const TITLE_MAX = 200;

type UploadResultsDrawerProps = {
  isOpen: boolean;
  onClose: () => void;
  /** The task it's for, e.g. "Upload your fasting blood test". */
  task?: string;
  onUploaded: (document: HealthDocument) => void;
};

/** "Upload your fasting blood test" → "Fasting blood test", a starting title. */
export function titleFromTask(task: string | undefined) {
  const rest = (task ?? '').replace(/^upload\s+(your\s+)?/i, '').trim();
  return rest ? rest.charAt(0).toUpperCase() + rest.slice(1) : '';
}

/** One opening: its own file and fields. */
function UploadForm({ isOpen, onClose, task, onUploaded }: UploadResultsDrawerProps) {
  const formId = useId();
  const fileId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File>();
  const [title, setTitle] = useState(() => titleFromTask(task));
  const [takenOn, setTakenOn] = useState('');
  const [errors, setErrors] = useState<{ file?: string; title?: string }>({});
  const [today] = useState(() => dateKey(new Date()));
  const upload = useUploadResult();

  function handleSubmit() {
    const found = {
      ...(!file ? { file: 'Choose a file to upload.' } : {}),
      ...(file && fileProblem(file) ? { file: fileProblem(file) } : {}),
      ...(!title.trim() ? { title: 'Give it a name, e.g. Fasting blood test.' } : {}),
    };
    setErrors(found);
    if (!file || Object.keys(found).length > 0) return;
    upload.mutate(
      { file, title: title.trim(), ...(takenOn && { takenOn }) },
      { onSuccess: onUploaded },
    );
  }

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      eyebrow="For Dr. Dieter"
      title="Upload your results"
      footer={
        <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-3">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            form={formId}
            isLoading={upload.isPending}
            loadingLabel="Uploading…"
          >
            <UploadIcon className="size-5" />
            Upload
          </Button>
        </div>
      }
    >
      <form
        id={formId}
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          handleSubmit();
        }}
        className="flex flex-col gap-5"
      >
        <div>
          <p id={`${fileId}-label`} className="text-body font-bold text-heading">
            Your file
          </p>
          <input
            ref={inputRef}
            id={fileId}
            type="file"
            accept={ACCEPTED_RESULTS}
            aria-labelledby={`${fileId}-label`}
            aria-describedby={`${fileId}-hint${errors.file ? ` ${fileId}-error` : ''}`}
            className="sr-only"
            onChange={(event) => {
              const chosen = event.target.files?.[0];
              setFile(chosen);
              setErrors(({ file: _file, ...rest }) => ({
                ...rest,
                ...(chosen && fileProblem(chosen) ? { file: fileProblem(chosen) } : {}),
              }));
            }}
          />
          <div className="mt-2 flex items-center gap-4 rounded-lg border border-dashed border-border-field bg-surface p-4">
            <span
              aria-hidden="true"
              className="flex size-10 shrink-0 items-center justify-center rounded-md bg-background text-orange-700"
            >
              <DocumentIcon className="size-5" />
            </span>
            <p className="min-w-0 flex-1 text-body-sm text-foreground">
              {file ? (
                <>
                  <span className="block truncate font-semibold text-heading">{file.name}</span>
                  {formatSize(file.size)}
                </>
              ) : (
                'No file chosen yet'
              )}
            </p>
            <Button variant="secondary" size="sm" onClick={() => inputRef.current?.click()}>
              {file ? 'Change' : 'Choose a file'}
            </Button>
          </div>
          <p id={`${fileId}-hint`} className="mt-2 text-caption text-muted">
            PDF, Word, PNG or JPG, up to 10 MB. Only you and your care team can see it.
          </p>
          {errors.file && (
            <p id={`${fileId}-error`} role="alert" className="mt-1 text-body-sm text-error-700">
              {errors.file}
            </p>
          )}
        </div>
        <TextField
          label="What is it?"
          maxLength={TITLE_MAX}
          value={title}
          onChange={(event) => {
            setTitle(event.target.value);
            setErrors(({ title: _title, ...rest }) => rest);
          }}
          error={errors.title}
        />
        <TextField
          label="Date of the test (optional)"
          type="date"
          max={today}
          value={takenOn}
          onChange={(event) => setTakenOn(event.target.value)}
        />
        {upload.isError && (
          <Alert tone="error" title="Your file didn’t upload">
            Please check your connection and try again.
          </Alert>
        )}
      </form>
    </Drawer>
  );
}

/** C·A4's "Upload results": a lab result for Dr. Dieter. Each opening starts clean. */
export function UploadResultsDrawer(props: UploadResultsDrawerProps) {
  const [opening, setOpening] = useState(props.isOpen ? 1 : 0);
  const [wasOpen, setWasOpen] = useState(props.isOpen);
  if (props.isOpen !== wasOpen) {
    setWasOpen(props.isOpen);
    if (props.isOpen) setOpening(opening + 1);
  }
  return <UploadForm key={opening} {...props} />;
}
