import { MOCK_LATENCY_MS, startSignup } from './api';

describe('startSignup (mock)', () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it('resolves with a registration id after the mock latency', async () => {
    jest.useFakeTimers();
    const pending = startSignup(
      { fullName: 'Jane Test', email: 'test@example.com', phone: '+15550142290' },
      { idempotencyKey: 'key-1' },
    );

    jest.advanceTimersByTime(MOCK_LATENCY_MS);

    await expect(pending).resolves.toEqual({ registrationId: expect.any(String) });
  });
});
