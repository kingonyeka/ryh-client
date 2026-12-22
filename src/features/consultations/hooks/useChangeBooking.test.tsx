import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';

import { cancelBooking, rescheduleBooking } from '../api';
import type { BookingList } from '../schemas';
import { makeMemberBooking } from '../test-data';
import { useCancelBooking, useRescheduleBooking, withChanged } from './useChangeBooking';
import { BOOKINGS_QUERY_KEY } from './useBookings';

jest.mock('../api', () => ({ rescheduleBooking: jest.fn(), cancelBooking: jest.fn() }));

const MOVED_TO = '2026-12-26T20:30:00.000Z';
const VISIT = makeMemberBooking();
const LATER = makeMemberBooking({ id: 'bk-2', startsAt: '2026-12-01T15:30:00.000Z' });
const PAST = makeMemberBooking({ id: 'bk-0', startsAt: '2026-10-01T15:30:00.000Z' });
const LIST: BookingList = { upcoming: [VISIT, LATER], past: [PAST] };

function setUp() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  queryClient.setQueryData(BOOKINGS_QUERY_KEY, LIST);
  queryClient.setQueryData([...BOOKINGS_QUERY_KEY, VISIT.id], VISIT);
  queryClient.setQueryData(['visit', VISIT.id], { state: 'scheduled' });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  return { queryClient, wrapper };
}

describe('changing a booking', () => {
  it('puts a moved visit in its new place, and a cancelled one in the past', () => {
    const moved = { ...VISIT, startsAt: MOVED_TO };
    expect(withChanged(LIST, moved).upcoming.map(({ id }) => id)).toEqual(['bk-2', 'bk-1']);

    const cancelled = { ...VISIT, status: 'cancelled' };
    expect(withChanged(LIST, cancelled)).toEqual({ upcoming: [LATER], past: [cancelled, PAST] });
  });

  it('shows the new time everywhere at once after a move (newest fixes)', async () => {
    const moved = { ...VISIT, startsAt: MOVED_TO };
    jest.mocked(rescheduleBooking).mockResolvedValue(moved);
    const onMoved = jest.fn();
    const { queryClient, wrapper } = setUp();
    const { result } = renderHook(
      () => useRescheduleBooking(VISIT.id, { onMoved, onRefused: jest.fn() }),
      { wrapper },
    );

    act(() => result.current.mutate(MOVED_TO));

    await waitFor(() => expect(onMoved).toHaveBeenCalled());
    expect(queryClient.getQueryData([...BOOKINGS_QUERY_KEY, VISIT.id])).toEqual(moved);
    expect(queryClient.getQueryData<BookingList>(BOOKINGS_QUERY_KEY)?.upcoming).toContainEqual(
      moved,
    );
    // The waiting room checks again next time it opens.
    expect(queryClient.getQueryState(['visit', VISIT.id])?.isInvalidated).toBe(true);
  });

  it('moves a cancelled visit to the past at once', async () => {
    const cancelled = { ...VISIT, status: 'cancelled' };
    jest.mocked(cancelBooking).mockResolvedValue(cancelled);
    const onCancelled = jest.fn();
    const { queryClient, wrapper } = setUp();
    const { result } = renderHook(() => useCancelBooking(VISIT.id, onCancelled), { wrapper });

    act(() => result.current.mutate(undefined));

    await waitFor(() => expect(onCancelled).toHaveBeenCalled());
    expect(queryClient.getQueryData<BookingList>(BOOKINGS_QUERY_KEY)?.past[0]).toEqual(cancelled);
  });
});
