import { ApiError } from '@/lib/api-client';

import {
  completeSignup,
  INVALID_CODE_STATUS,
  isInvalidCodeError,
  MOCK_LATENCY_MS,
  MOCK_VALID_CODE,
  resendCode,
  startSignup,
  verifyCode,
} from './api';

describe('signup api (mock)', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  async function afterLatency<T>(promise: Promise<T>) {
    await jest.advanceTimersByTimeAsync(MOCK_LATENCY_MS);
    return promise;
  }

  it('startSignup resolves with a registration id', async () => {
    const result = afterLatency(
      startSignup(
        { fullName: 'Jane Test', email: 'test@example.com', phone: '+15550142290' },
        { idempotencyKey: 'key-1' },
      ),
    );

    await expect(result).resolves.toEqual({ registrationId: expect.any(String) });
  });

  it('verifyCode accepts the mock code', async () => {
    const result = afterLatency(verifyCode({ registrationId: 'reg-1', code: MOCK_VALID_CODE }));

    await expect(result).resolves.toEqual({ verificationToken: expect.any(String) });
  });

  it('verifyCode rejects any other code as invalid', async () => {
    const result = verifyCode({ registrationId: 'reg-1', code: '123456' });
    const assertion = expect(result).rejects.toMatchObject({ status: INVALID_CODE_STATUS });

    await jest.advanceTimersByTimeAsync(MOCK_LATENCY_MS);
    await assertion;
  });

  it('completeSignup resolves', async () => {
    const result = afterLatency(
      completeSignup(
        { verificationToken: 'token-1', password: 'Password12' },
        { idempotencyKey: 'key-1' },
      ),
    );

    await expect(result).resolves.toBeUndefined();
  });

  it('resendCode resolves', async () => {
    await expect(afterLatency(resendCode({ registrationId: 'reg-1' }))).resolves.toBeUndefined();
  });
});

describe('isInvalidCodeError', () => {
  it('is true only for an ApiError with the invalid-code status', () => {
    expect(isInvalidCodeError(new ApiError(INVALID_CODE_STATUS, {}))).toBe(true);
    expect(isInvalidCodeError(new ApiError(500, {}))).toBe(false);
    expect(isInvalidCodeError(new Error('network down'))).toBe(false);
  });
});
