import { api } from '@/lib/api-client';

import { sendContactRequest } from './api';

jest.mock('@/lib/api-client', () => ({
  ...jest.requireActual('@/lib/api-client'),
  api: jest.fn(),
}));

const REQUEST = {
  fullName: 'Jane Test',
  email: 'test@example.com',
  phone: '',
  requestType: 'billing' as const,
  message: 'I think I was charged twice.',
  consent: true as const,
};
const SENT = {
  reference: 'RYH-7KQ2MX',
  topic: 'billing',
  receivedAt: '2026-12-10T10:15:00.000Z',
  email: 'test@example.com',
};

describe('sendContactRequest', () => {
  beforeEach(() => jest.mocked(api).mockResolvedValue(SENT));

  it('posts the request with its topic, leaving out an empty phone and the consent tick', async () => {
    await expect(sendContactRequest(REQUEST, { idempotencyKey: 'key-1' })).resolves.toEqual(SENT);

    expect(api).toHaveBeenCalledWith('/contact', {
      method: 'POST',
      body: {
        fullName: 'Jane Test',
        email: 'test@example.com',
        topic: 'billing',
        message: 'I think I was charged twice.',
      },
      idempotencyKey: 'key-1',
    });
  });

  it('sends a phone when there is one', async () => {
    await sendContactRequest({ ...REQUEST, phone: '(214) 555-0187' }, { idempotencyKey: 'key-2' });

    expect(jest.mocked(api).mock.lastCall?.[1]?.body).toMatchObject({ phone: '(214) 555-0187' });
  });
});
