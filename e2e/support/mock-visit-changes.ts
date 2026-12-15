import type { Page, Route } from '@playwright/test';

import type { MemberBooking } from '../../src/features/consultations/schemas';
import { CORS_HEADERS } from './mock-identity-api';

// Moving and cancelling one visit, layered over mockPortalApi. Shapes follow
// references/api-reference.md → Booking a consultation (availability) and The visit.

const DAY_MS = 86_400_000;
const DAYS_SHOWN = 7;
const MONDAY_TO_SATURDAY = [1, 2, 3, 4, 5, 6];

const addDays = (date: string, days: number) =>
  new Date(Date.parse(`${date}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10);

/** GET /consultations/availability: closed on Sundays; one time a day is taken. */
function availability(url: URL) {
  const from = url.searchParams.get('from') ?? '';
  const timeZone = url.searchParams.get('timeZone') ?? 'America/New_York';
  const label = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone });
  const days = Array.from({ length: DAYS_SHOWN }, (_, index) => {
    const date = addDays(from, index);
    const day = new Date(`${date}T12:00:00Z`);
    const isOpen = MONDAY_TO_SATURDAY.includes(day.getUTCDay());
    const slots = (isOpen ? [14, 15, 16, 18, 19, 20] : []).map((hour) => {
      const startsAt = `${date}T${hour}:00:00.000Z`;
      return {
        startsAt,
        endsAt: `${date}T${hour}:30:00.000Z`,
        label: label.format(new Date(startsAt)),
        period: hour < 17 ? 'morning' : 'afternoon',
        available: hour !== 15,
      };
    });
    return {
      date,
      weekday: day.toUTCString().slice(0, 3),
      open: slots.filter((slot) => slot.available).length,
      closed: !isOpen,
      slots,
    };
  });
  return {
    visitType: { key: 'fit', name: 'Metabolic Reset Fit Consultation', minutes: 30 },
    clinician: { id: 'clin-1', name: 'Dr. Dieter', title: 'Lead physician' },
    timeZone,
    zoneLabel: 'ET',
    from,
    to: addDays(from, DAYS_SHOWN - 1),
    nextAvailable: days.flatMap((day) => day.slots)[0]?.startsAt ?? null,
    acceptingBookings: true,
    bookable: true,
    days,
  };
}

/**
 * Keeps one booking and changes it as the API does. `takenFirst` refuses the first move with
 * `409 slot_taken`. Returns what was sent.
 */
export async function mockVisitChanges(
  page: Page,
  initial: MemberBooking,
  { takenFirst = false }: { takenFirst?: boolean } = {},
) {
  let booking = initial;
  let isTaken = takenFirst;
  const sent: { path: string; body: unknown }[] = [];

  const reply = (route: Route, status: number, body: unknown) =>
    route.fulfill({
      status,
      headers: { ...CORS_HEADERS, 'content-type': 'application/json' },
      body: JSON.stringify(body),
    });

  await page.route('**/v1/**', (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const path = url.pathname.replace(/^\/v1/, '');
    const ownPath = `/bookings/${booking.id}`;

    if (request.method() === 'GET') {
      if (path === '/consultations/availability') return reply(route, 200, availability(url));
      if (path === ownPath) return reply(route, 200, booking);
      return route.fallback();
    }
    if (request.method() !== 'POST') return route.fallback();

    if (path === `${ownPath}/reschedule`) {
      const body = request.postDataJSON() as { startsAt: string };
      sent.push({ path, body });
      if (isTaken) {
        isTaken = false;
        const next = new Date(Date.parse(body.startsAt) + 2 * 3_600_000).toISOString();
        return reply(route, 409, {
          status: 409,
          code: 'slot_taken',
          nextAvailable: [{ startsAt: next, label: 'Later' }],
        });
      }
      const length = Date.parse(booking.endsAt) - Date.parse(booking.startsAt);
      booking = {
        ...booking,
        startsAt: body.startsAt,
        endsAt: new Date(Date.parse(body.startsAt) + length).toISOString(),
      };
      return reply(route, 200, booking);
    }
    if (path === `${ownPath}/cancel`) {
      sent.push({ path, body: request.postDataJSON() });
      booking = { ...booking, status: 'cancelled', visit: null };
      return reply(route, 200, booking);
    }
    return route.fallback();
  });

  return sent;
}
