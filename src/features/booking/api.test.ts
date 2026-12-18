import { clearGuestSession, setGuestSession } from '@/features/checkout';
import { api, ApiError } from '@/lib/api-client';

import {
  changeBookingTime,
  getAvailability,
  getBooking,
  holdBooking,
  releaseHold,
  saveBookingDetails,
} from './api';
import { suggestionsFrom } from './hooks/useHoldTime';
import { TEST_AVAILABILITY, makeBooking } from './test-data';

jest.mock('@/lib/api-client', () => ({
  ...jest.requireActual('@/lib/api-client'),
  api: jest.fn(),
}));

const mockApi = jest.mocked(api);
const ID = '11111111-1111-4111-8111-111111111111';

describe('booking api', () => {
  beforeEach(() => {
    mockApi.mockReset();
    clearGuestSession();
    setGuestSession({ assessmentToken: 'assessment-token', bookingToken: 'booking-token' });
  });

  it('reads a week of times in the chosen zone', async () => {
    mockApi.mockResolvedValue(TEST_AVAILABILITY);

    await getAvailability('fit', '2026-11-23', 'America/New_York');

    expect(mockApi).toHaveBeenCalledWith(
      '/consultations/availability?visitType=fit&from=2026-11-23&days=7&timeZone=America%2FNew_York',
      { auth: false },
    );
  });

  it('holds a time with the assessment token, and moves it with the booking token', async () => {
    mockApi.mockResolvedValueOnce({ booking: makeBooking(), guestToken: 'new-token' });
    const request = { visitType: 'fit' as const, startsAt: 'x', timeZone: 'America/New_York' };

    await expect(holdBooking(request)).resolves.toMatchObject({ guestToken: 'new-token' });
    expect(mockApi).toHaveBeenLastCalledWith('/bookings', {
      method: 'POST',
      body: request,
      headers: { 'X-Assessment-Token': 'assessment-token' },
    });

    mockApi.mockResolvedValueOnce(makeBooking());
    await changeBookingTime(ID, 'y');
    expect(mockApi).toHaveBeenLastCalledWith(`/bookings/${ID}`, {
      method: 'PATCH',
      body: { startsAt: 'y' },
      headers: { 'X-Booking-Token': 'booking-token' },
    });
  });

  it('reads, releases and completes a booking', async () => {
    mockApi.mockResolvedValue(makeBooking());

    await getBooking(ID);
    expect(mockApi).toHaveBeenLastCalledWith(`/bookings/${ID}`, {
      headers: { 'X-Booking-Token': 'booking-token' },
    });

    await releaseHold(ID);
    expect(mockApi).toHaveBeenLastCalledWith(`/bookings/${ID}/hold`, {
      method: 'DELETE',
      headers: { 'X-Booking-Token': 'booking-token' },
    });

    const details = { fullName: 'Jane Test', email: 'test@example.com', phone: '+15550142290' };
    await saveBookingDetails(ID, details);
    expect(mockApi).toHaveBeenLastCalledWith(`/bookings/${ID}/details`, {
      method: 'PUT',
      body: details,
      headers: { 'X-Booking-Token': 'booking-token' },
    });
  });

  it('reads the next free times from a slot_taken error', () => {
    const next = [{ startsAt: '2026-11-24T16:30:00.000Z', label: '11:30 AM' }];
    expect(suggestionsFrom(new ApiError(409, { code: 'slot_taken', nextAvailable: next }))).toEqual(
      next,
    );
    expect(suggestionsFrom(new ApiError(409, { code: 'slot_taken' }))).toEqual([]);
    expect(suggestionsFrom(new ApiError(400, { code: 'slot_too_soon' }))).toEqual([]);
  });
});
