'use client';

import { useState } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/ToastProvider';
import { describeRateLimit } from '@/lib/rate-limit';

import { PREFERENCES_RESET_TOAST, PREFERENCES_SAVED_TOAST, type ChannelKey } from '../constants';
import {
  useNotificationPreferences,
  useResetNotificationPreferences,
  useSaveNotificationPreferences,
  useUndoNotificationPreferences,
} from '../hooks/useNotificationPreferences';
import {
  changesFrom,
  draftFrom,
  hasChanges,
  restoreAll,
  undoFor,
  withChannel,
  type PreferencesDraft,
} from '../notification-draft';
import type { NotificationPreferencesUpdate } from '../types';
import { NotificationMatrix } from './NotificationMatrix';
import { NotificationSettingsSkeleton } from './NotificationSettingsSkeleton';
import { QuietHoursCard } from './QuietHoursCard';

const TRY_AGAIN = 'Please check your connection and try again.';

/** NT·02 Notifications tab: the switch table, quiet hours, Reset to default and Save. */
export function NotificationSettings() {
  const toast = useToast();
  const preferences = useNotificationPreferences();
  const save = useSaveNotificationPreferences();
  const reset = useResetNotificationPreferences();
  const undo = useUndoNotificationPreferences();
  // Unsaved changes only; null means the switches show what's saved.
  const [draft, setDraft] = useState<PreferencesDraft | null>(null);

  if (preferences.isPending) return <NotificationSettingsSkeleton />;
  if (preferences.isLoadingError) {
    return (
      <Alert tone="error" title="We couldn't load your notification settings">
        <p>{TRY_AGAIN}</p>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => preferences.refetch()}
          isLoading={preferences.isFetching}
          loadingLabel="Loading…"
          className="mt-3"
        >
          Try again
        </Button>
      </Alert>
    );
  }

  const saved = preferences.data;
  const current = draft ?? draftFrom(saved);
  const changes = changesFrom(saved, current);
  const isDirty = hasChanges(changes);
  const failure = save.error ?? reset.error;
  const problem = failure
    ? (describeRateLimit(failure) ?? {
        title: save.isError
          ? "We couldn't save your preferences"
          : "We couldn't reset your preferences",
        body: TRY_AGAIN,
      })
    : undefined;

  function edit(next: PreferencesDraft) {
    save.reset();
    reset.reset();
    setDraft(next);
  }

  function showUndoToast(
    message: typeof PREFERENCES_SAVED_TOAST,
    previous: NotificationPreferencesUpdate,
  ) {
    toast.show({ ...message, action: { label: 'Undo', onClick: () => undo.mutate(previous) } });
  }

  function handleSave() {
    reset.reset();
    save.mutate(changes, {
      onSuccess: () => {
        setDraft(null);
        showUndoToast(PREFERENCES_SAVED_TOAST, undoFor(saved, changes));
      },
    });
  }

  function handleReset() {
    save.reset();
    reset.mutate(undefined, {
      onSuccess: () => {
        setDraft(null);
        showUndoToast(PREFERENCES_RESET_TOAST, restoreAll(saved));
      },
    });
  }

  function handleChannel(topic: string, channel: ChannelKey, isOn: boolean) {
    edit(withChannel(current, topic, channel, isOn));
  }

  return (
    <div className="flex flex-col gap-6">
      <NotificationMatrix
        channels={current.channels}
        required={saved.required}
        onChange={handleChannel}
      />
      <QuietHoursCard
        quietHours={saved.quietHours}
        timeZone={saved.timeZone}
        isOn={current.isQuietHoursOn}
        onChange={(isOn) => edit({ ...current, isQuietHoursOn: isOn })}
      />

      {problem && (
        <Alert tone="error" title={problem.title}>
          {problem.body}
        </Alert>
      )}

      <div className="flex items-center justify-between md:justify-end md:gap-5">
        <Button
          variant="tertiary"
          size="md"
          onClick={handleReset}
          disabled={save.isPending}
          isLoading={reset.isPending}
          loadingLabel="Resetting…"
        >
          Reset to default
        </Button>
        <Button
          size="md"
          onClick={handleSave}
          disabled={!isDirty || reset.isPending}
          isLoading={save.isPending}
          loadingLabel="Saving…"
          className="px-5"
        >
          Save preferences
        </Button>
      </div>
    </div>
  );
}
