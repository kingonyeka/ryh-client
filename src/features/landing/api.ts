import type { ContactRequest, ContactResponse } from './contact-schema';

/** No contact endpoint exists yet (references: api-reference.md covers identity, comms, video). */
export class ContactUnavailableError extends Error {
  constructor() {
    super('The contact endpoint is not available yet.');
    this.name = 'ContactUnavailableError';
  }
}

/**
 * Sends a Contact us request.
 *
 * TODO(contact): call the endpoint once the backend team publishes it, through `api()` from
 * `@/lib/api-client` with `{ method: 'POST', body: request, idempotencyKey, auth: false }`, and
 * parse the answer with `contactResponseSchema` (`{ reference: "RC-20481" }`). Until then the
 * form tells people to email or call instead.
 */
export async function sendContactRequest(
  _request: ContactRequest,
  _options: { idempotencyKey: string },
): Promise<ContactResponse> {
  throw new ContactUnavailableError();
}
