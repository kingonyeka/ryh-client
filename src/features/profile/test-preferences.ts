// Test-only NT·02 data shaped like GET /account/notification-preferences.
import type { NotificationPreferences } from './schemas';

export const TEST_PREFERENCES: NotificationPreferences = {
  channels: {
    visitReminders: { email: true, sms: true, inApp: true },
    reportsAndResults: { email: true, sms: false, inApp: true },
    planReminders: { email: false, sms: false, inApp: true },
    consultationTeamMessages: { email: true, sms: true, inApp: true },
    courseUpdates: { email: true, sms: false, inApp: true },
    paymentsAndReceipts: { email: true, sms: false, inApp: true },
    newsAndOffers: { email: false, sms: false, inApp: false },
  },
  required: ['visitReminders', 'paymentsAndReceipts'],
  quietHours: { enabled: true, start: '21:00', end: '07:00' },
  timeZone: 'America/New_York',
  isDefault: true,
};
