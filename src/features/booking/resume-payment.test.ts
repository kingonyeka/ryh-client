import { cancelOrder } from '@/features/checkout/api';
import { makeOrder } from '@/features/checkout/test-data';
import { ApiError } from '@/lib/api-client';

import { getBooking, holdBooking, saveBookingDetails } from './api';
import { holdSameTimeAgain, isUnfinished, orderTitle, resumePayment } from './resume-payment';
import { makeBooking, TEST_BOOKING_ID } from './test-data';

jest.mock('./api', () => ({
  getBooking: jest.fn(),
  holdBooking: jest.fn(),
  saveBookingDetails: jest.fn(),
}));
jest.mock('@/features/checkout/api', () => ({
  ...jest.requireActual('@/features/checkout/api'),
  cancelOrder: jest.fn(),
}));

const NOW = Date.parse('2026-12-21T12:00:00.000Z');
const NEW_ID = 'booking-2';
const DETAILS = { fullName: 'Jane Test', email: 'test@example.com', phone: '+15550142290' };
const EXPIRED = makeBooking({
  status: 'expired',
  hold: null,
  details: DETAILS,
  detailsComplete: true,
});

describe('unfinished payments', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    jest.mocked(cancelOrder).mockResolvedValue(makeOrder({ status: 'cancelled' }));
    jest.mocked(holdBooking).mockResolvedValue({ booking: makeBooking({ id: NEW_ID }) });
    jest
      .mocked(saveBookingDetails)
      .mockResolvedValue(makeBooking({ id: NEW_ID, details: DETAILS, detailsComplete: true }));
  });

  it('knows a first payment that was never finished', () => {
    expect(isUnfinished(makeOrder())).toBe(true);
    expect(isUnfinished(makeOrder({ status: 'paid' }))).toBe(false);
    expect(
      isUnfinished(makeOrder({ payments: [{ id: 'pay-1', amount: 5000 }], status: 'overdue' })),
    ).toBe(false);
    expect(orderTitle(makeOrder())).toBe('Metabolic Reset Fit Consultation');
  });

  it('carries on with the same order while the time is still held', async () => {
    jest
      .mocked(getBooking)
      .mockResolvedValue(makeBooking({ hold: { expiresAt: '2026-12-21T12:20:00.000Z' } }));

    await expect(resumePayment(makeOrder(), NOW)).resolves.toBe(
      `/book/payment?booking=${TEST_BOOKING_ID}&order=order-1`,
    );
    expect(cancelOrder).not.toHaveBeenCalled();
  });

  it('holds the same time again, with the same details, once the hold has run out', async () => {
    jest.mocked(getBooking).mockResolvedValue(EXPIRED);

    await expect(resumePayment(makeOrder(), NOW, 'Africa/Lagos')).resolves.toBe(
      `/book/payment?booking=${NEW_ID}`,
    );
    expect(cancelOrder).toHaveBeenCalledWith('order-1');
    expect(holdBooking).toHaveBeenCalledWith({
      visitType: 'fit',
      startsAt: EXPIRED.startsAt,
      timeZone: 'Africa/Lagos',
    });
    expect(saveBookingDetails).toHaveBeenCalledWith(NEW_ID, {
      ...DETAILS,
      timeZone: 'Africa/Lagos',
    });
  });

  it('asks for details when they were never given', async () => {
    await expect(holdSameTimeAgain(makeBooking({ status: 'expired', hold: null }))).resolves.toBe(
      `/book/details?booking=${NEW_ID}`,
    );
    expect(saveBookingDetails).not.toHaveBeenCalled();
  });

  it('opens the time picker when the time was taken meanwhile', async () => {
    jest
      .mocked(holdBooking)
      .mockRejectedValue(new ApiError(409, { status: 409, code: 'slot_taken' }));

    await expect(holdSameTimeAgain(EXPIRED)).resolves.toBe('/book/time?type=fit');
    await expect(
      holdSameTimeAgain(
        makeBooking({ visitType: { key: 'follow_up', shortName: 'Follow-up', minutes: 20 } }),
      ),
    ).resolves.toBe('/book/time?type=follow_up');

    jest.mocked(holdBooking).mockRejectedValue(new TypeError('Failed to fetch'));
    await expect(holdSameTimeAgain(EXPIRED)).rejects.toThrow('Failed to fetch');
  });

  it('sends the program and courses back to their own payment pages', async () => {
    const course = makeOrder({
      lines: [{ name: 'Complete Course', kind: 'course', refId: 'complete-course' }],
    });

    await expect(resumePayment(course, NOW)).resolves.toBe(
      '/learn/complete-course/unlock?order=order-1',
    );
    expect(getBooking).not.toHaveBeenCalled();
  });
});
