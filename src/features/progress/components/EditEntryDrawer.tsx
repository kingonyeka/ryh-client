'use client';

import { useId, useState } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Drawer } from '@/components/ui/Drawer';
import { ClockIcon, ShieldIcon, TrashIcon } from '@/components/ui/icons';
import { useToast } from '@/components/ui/ToastProvider';
import { getErrorCode } from '@/lib/api-client';
import { formatClock, formatDay } from '@/lib/dates';

import { entryPatch, formFromEntry, validateEntry, type EntryErrors } from '../entry-form';
import { timeKey } from '../entry-time';
import { useDeleteWeightEntry, useEditWeightEntry } from '../hooks/useWeight';
import { useWeightUnit } from '../hooks/useWeightUnit';
import type { WeightEntry } from '../schemas';
import { EntryFields } from './EntryFields';

const NOT_FOUND = 'weight_entry_not_found';

/** "Monday 4 January" */
function longDay(iso: string) {
  return new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })
    .format(new Date(iso))
    .replace(',', '');
}

/** "Logged Mon 4 Jan at 7:35 AM · not edited before" */
function loggedLine(entry: WeightEntry) {
  const logged = `Logged ${formatDay(entry.takenAt)} at ${formatClock(entry.takenAt)}`;
  return `${logged} · ${entry.editedAt ? `edited ${formatDay(entry.editedAt)}` : 'not edited before'}`;
}

type EditEntryDrawerProps = {
  /** The entry being edited; the drawer is open while there is one. */
  entry: WeightEntry | undefined;
  onClose: () => void;
};

type PanelProps = { entry: WeightEntry; isOpen: boolean; onClose: () => void };

function EditEntryPanel({ entry, isOpen, onClose }: PanelProps) {
  const formId = useId();
  const toast = useToast();
  const [now] = useState(() => new Date());
  const [unit, setUnit] = useWeightUnit();
  const [form, setForm] = useState(() => formFromEntry(entry, unit));
  const [errors, setErrors] = useState<EntryErrors>({});
  const [isDeleting, setIsDeleting] = useState(false);
  const edit = useEditWeightEntry();
  const remove = useDeleteWeightEntry();
  const takenAt = new Date(entry.takenAt);

  function handleGone(error: unknown) {
    if (getErrorCode(error) !== NOT_FOUND) return;
    toast.show({ title: 'That entry was already deleted' });
    onClose();
  }

  function save() {
    const found = validateEntry(form, unit);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    edit.mutate(
      { id: entry.id, body: entryPatch(form, unit) },
      {
        onSuccess: () => {
          toast.show({ title: 'Entry updated', description: 'Your trend and totals are updated.' });
          onClose();
        },
        onError: handleGone,
      },
    );
  }

  function confirmDelete() {
    remove.mutate(entry.id, {
      onSuccess: () => {
        toast.show({ title: 'Entry deleted' });
        onClose();
      },
      onError: handleGone,
    });
  }

  const failed = (edit.isError || remove.isError) && !edit.isPending && !remove.isPending;

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      eyebrow="Edit entry"
      title={longDay(entry.takenAt)}
      footer={
        isDeleting ? (
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <p className="flex-1 text-body font-semibold text-heading">Delete this entry?</p>
            <div className="grid grid-cols-2 gap-3">
              <Button variant="secondary" onClick={() => setIsDeleting(false)}>
                Keep it
              </Button>
              <Button
                className="bg-error-600 enabled:hover:bg-error-700 enabled:active:bg-error-700"
                onClick={confirmDelete}
                isLoading={remove.isPending}
                loadingLabel="Deleting…"
              >
                Delete
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col-reverse gap-3 md:flex-row md:items-center">
            <Button
              variant="tertiary"
              className="text-error-700 md:mr-auto md:px-0 md:hover:bg-transparent"
              onClick={() => setIsDeleting(true)}
            >
              <TrashIcon className="size-5" />
              Delete entry
            </Button>
            <div className="grid grid-cols-2 gap-3">
              <Button variant="secondary" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" form={formId} isLoading={edit.isPending} loadingLabel="Saving…">
                Save changes
              </Button>
            </div>
          </div>
        )
      }
    >
      <form
        id={formId}
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          save();
        }}
        className="flex flex-col gap-5"
      >
        <EntryFields
          form={form}
          onChange={(patch) => setForm((current) => ({ ...current, ...patch }))}
          errors={errors}
          unit={unit}
          onUnitChange={setUnit}
          now={now}
          keep={{ date: takenAt, time: timeKey(takenAt) }}
          weightHint={
            <p className="flex items-center gap-2 text-body-sm text-muted">
              <ClockIcon className="size-4" />
              {loggedLine(entry)}
            </p>
          }
        />
        <p className="flex items-start gap-3 rounded-md bg-slate-100 p-4 text-body-sm text-foreground">
          <ShieldIcon className="mt-0.5 size-5 shrink-0 text-success-500" />
          Dr. Dieter sees the updated value. Your trend and totals recalculate automatically.
        </p>
        {failed && (
          <Alert tone="error" title="We couldn't save that">
            Check your connection and try again.
          </Alert>
        )}
      </form>
    </Drawer>
  );
}

/** WJ·06: change or delete one weigh-in (the API keeps the old value for the care team). */
export function EditEntryDrawer({ entry, onClose }: EditEntryDrawerProps) {
  // The last entry stays while the drawer closes, so it can slide away and give focus back.
  const [shown, setShown] = useState(entry);
  // Each opening starts from the saved entry, not from edits that were cancelled.
  const [opening, setOpening] = useState(0);
  const [wasOpen, setWasOpen] = useState(false);
  const isOpen = Boolean(entry);
  if (isOpen !== wasOpen) {
    setWasOpen(isOpen);
    if (isOpen) setOpening(opening + 1);
  }
  if (entry && entry !== shown) setShown(entry);
  if (!shown) return null;
  return <EditEntryPanel key={opening} entry={shown} isOpen={isOpen} onClose={onClose} />;
}
