import { saveFile } from '@/lib/save-file';

// CE·06 "Add reminder to calendar": the API has no calendar entry for sign-ups opening, so the
// browser makes a one-event .ics file (no personal or health data in it).

const REMINDER_MINUTES = 30;
const MINUTE_MS = 60_000;
const LINE_BREAK = '\r\n';

/** 20270315T130000Z */
function icsTime(date: Date) {
  return date
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}/, '');
}

/** The .ics text for "sign-ups open" at `opensAt`. */
export function reminderIcs(opensAt: string, programTitle: string, now: Date) {
  const start = new Date(opensAt);
  const end = new Date(start.getTime() + REMINDER_MINUTES * MINUTE_MS);
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Reclaim Your Health//Coaching//EN',
    'BEGIN:VEVENT',
    `UID:signups-${icsTime(start)}@reclaimyourhealth`,
    `DTSTAMP:${icsTime(now)}`,
    `DTSTART:${icsTime(start)}`,
    `DTEND:${icsTime(end)}`,
    `SUMMARY:Sign-ups open: ${programTitle}`,
    'DESCRIPTION:Waitlist members choose a start date first. Log in to Reclaim Your Health.',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join(LINE_BREAK);
}

export function saveReminder(opensAt: string, programTitle: string) {
  const text = reminderIcs(opensAt, programTitle, new Date());
  saveFile(new Blob([text], { type: 'text/calendar' }), 'coaching-signups-open.ics');
}
