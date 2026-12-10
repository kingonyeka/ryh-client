import { api } from '@/lib/api-client';

import { contactResponseSchema, type ContactRequest } from './contact-schema';

/**
 * Sends a Contact us request (`POST /contact`). Anyone can send it; when the member is signed in
 * the token goes too and the message is linked to their account. The form's "Request type" is
 * the API's `topic`; the consent tick stays in the browser.
 */
export async function sendContactRequest(
  request: ContactRequest,
  { idempotencyKey }: { idempotencyKey: string },
) {
  return contactResponseSchema.parse(
    await api<unknown>('/contact', {
      method: 'POST',
      body: {
        fullName: request.fullName,
        email: request.email,
        ...(request.phone ? { phone: request.phone } : {}),
        topic: request.requestType,
        message: request.message,
      },
      idempotencyKey,
    }),
  );
}
