import { ContactUnavailableError, sendContactRequest } from './api';

describe('sendContactRequest', () => {
  it('reports that the endpoint is not available yet', async () => {
    await expect(
      sendContactRequest(
        {
          fullName: 'Jane Test',
          email: 'test@example.com',
          phone: '',
          requestType: 'other',
          message: '',
          consent: true,
        },
        { idempotencyKey: 'key-1' },
      ),
    ).rejects.toBeInstanceOf(ContactUnavailableError);
  });
});
