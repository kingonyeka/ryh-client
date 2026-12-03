import {
  changesFrom,
  draftFrom,
  hasChanges,
  restoreAll,
  undoFor,
  withChannel,
} from './notification-draft';
import { TEST_PREFERENCES as SAVED } from './test-preferences';

describe('notification draft', () => {
  it('starts with no changes', () => {
    const changes = changesFrom(SAVED, draftFrom(SAVED));

    expect(changes).toEqual({});
    expect(hasChanges(changes)).toBe(false);
  });

  it('sends whole rows for the topics that changed, and quiet hours if it changed', () => {
    let draft = withChannel(draftFrom(SAVED), 'newsAndOffers', 'email', true);
    draft = withChannel(draft, 'planReminders', 'sms', true);
    draft = { ...draft, isQuietHoursOn: false };

    const changes = changesFrom(SAVED, draft);

    expect(changes).toEqual({
      channels: {
        planReminders: { email: false, sms: true, inApp: true },
        newsAndOffers: { email: true, sms: false, inApp: false },
      },
      quietHours: { enabled: false },
    });
    expect(hasChanges(changes)).toBe(true);
  });

  it('forgets a switch turned back to its saved value', () => {
    const there = withChannel(draftFrom(SAVED), 'courseUpdates', 'sms', true);
    const back = withChannel(there, 'courseUpdates', 'sms', false);

    expect(hasChanges(changesFrom(SAVED, back))).toBe(false);
  });

  it('undoes a save by putting back the saved rows and quiet hours it changed', () => {
    const changes = {
      channels: { newsAndOffers: { email: true, sms: true, inApp: true } },
      quietHours: { enabled: false },
    };

    expect(undoFor(SAVED, changes)).toEqual({
      channels: { newsAndOffers: { email: false, sms: false, inApp: false } },
      quietHours: { enabled: true },
    });
    expect(undoFor(SAVED, { quietHours: { enabled: false } })).toEqual({
      quietHours: { enabled: true },
    });
    // A topic that wasn't saved before has nothing to go back to.
    expect(
      undoFor(SAVED, { channels: { newTopic: { email: true, sms: true, inApp: true } } }),
    ).toEqual({ channels: {} });
  });

  it('undoes a reset by putting back everything', () => {
    expect(restoreAll(SAVED)).toEqual({
      channels: SAVED.channels,
      quietHours: SAVED.quietHours,
    });
  });
});
