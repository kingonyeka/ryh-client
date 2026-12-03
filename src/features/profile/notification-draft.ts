import type { ChannelKey } from './constants';
import type { ChannelSettings, NotificationPreferences } from './schemas';
import type { NotificationPreferencesUpdate } from './types';

/** What the switches show: the saved values plus any unsaved changes. */
export type PreferencesDraft = {
  channels: Record<string, ChannelSettings>;
  isQuietHoursOn: boolean;
};

export function draftFrom(saved: NotificationPreferences): PreferencesDraft {
  return { channels: saved.channels, isQuietHoursOn: saved.quietHours.enabled };
}

export function withChannel(
  draft: PreferencesDraft,
  topic: string,
  channel: ChannelKey,
  isOn: boolean,
): PreferencesDraft {
  const row = draft.channels[topic];
  // istanbul ignore if -- only rows that exist have switches.
  if (!row) return draft;
  return { ...draft, channels: { ...draft.channels, [topic]: { ...row, [channel]: isOn } } };
}

function isSameRow(a: ChannelSettings | undefined, b: ChannelSettings) {
  return a?.email === b.email && a.sms === b.sms && a.inApp === b.inApp;
}

/** The PUT body for what changed: whole rows (the API takes them that way) and/or quiet hours. */
export function changesFrom(
  saved: NotificationPreferences,
  draft: PreferencesDraft,
): NotificationPreferencesUpdate {
  const channels = Object.fromEntries(
    Object.entries(draft.channels).filter(([topic, row]) => !isSameRow(saved.channels[topic], row)),
  );
  return {
    ...(Object.keys(channels).length > 0 && { channels }),
    ...(draft.isQuietHoursOn !== saved.quietHours.enabled && {
      quietHours: { enabled: draft.isQuietHoursOn },
    }),
  };
}

export function hasChanges(update: NotificationPreferencesUpdate) {
  return Boolean(update.channels || update.quietHours);
}

/** The PUT body that puts back what `update` is about to change (Undo after a save). */
export function undoFor(
  saved: NotificationPreferences,
  update: NotificationPreferencesUpdate,
): NotificationPreferencesUpdate {
  const channels = Object.fromEntries(
    Object.keys(update.channels ?? {}).flatMap((topic) => {
      const row = saved.channels[topic];
      return row ? [[topic, row]] : [];
    }),
  );
  return {
    ...(update.channels && { channels }),
    ...(update.quietHours && { quietHours: { enabled: saved.quietHours.enabled } }),
  };
}

/** The PUT body that puts back everything (Undo after a reset). */
export function restoreAll(saved: NotificationPreferences): NotificationPreferencesUpdate {
  return { channels: saved.channels, quietHours: saved.quietHours };
}
