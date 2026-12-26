'use client';

import { useMutation } from '@tanstack/react-query';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { ApiError } from '@/lib/api-client';

import { answerNewsletterLink } from '../api';
import { BLOG_PATH } from '../blog-links';
import { NEWSLETTER_LINKS } from '../content';

export type NewsletterAction = 'confirm' | 'unsubscribe';

/** The API's token rule: shorter or longer can't be one of its links. */
const TOKEN_LENGTH = { min: 10, max: 100 } as const;
const TOO_MANY = 429;
/** 404 `newsletter_link_invalid`, or 400 for a token the API can't read. */
const INVALID_LINK = new Set([400, 404]);

const isTokenShaped = (token: string | undefined): token is string =>
  token !== undefined && token.length >= TOKEN_LENGTH.min && token.length <= TOKEN_LENGTH.max;

type NewsletterLinkPageProps = { action: NewsletterAction; token: string | undefined };

/**
 * Where the newsletter's emails link: confirm a sign-up, or unsubscribe. Nothing happens until
 * the button is pressed, so mail scanners that open links don't confirm or unsubscribe anyone.
 */
export function NewsletterLinkPage({ action, token }: NewsletterLinkPageProps) {
  const copy = NEWSLETTER_LINKS[action];
  const answer = useMutation({
    mutationFn: (linkToken: string) => answerNewsletterLink(action, linkToken),
  });
  const error = answer.error;
  const isInvalid =
    !isTokenShaped(token) || (error instanceof ApiError && INVALID_LINK.has(error.status));

  let title: string = copy.title;
  let text: string = copy.text;
  if (isInvalid) {
    title = NEWSLETTER_LINKS.invalid.title;
    text = NEWSLETTER_LINKS.invalid.text;
  } else if (answer.data) {
    title = copy.doneTitle;
    text = copy.doneText(answer.data.email);
  }
  const isDone = isInvalid || Boolean(answer.data);

  return (
    <main className="flex flex-1 items-start justify-center bg-surface px-6 py-16 md:px-10 md:py-24 lg:px-page">
      <div className="w-full max-w-120 rounded-md bg-background p-8 text-center shadow-low md:p-10">
        <h1 className="text-h1-mobile text-foreground md:text-h1">{title}</h1>
        <p role={isDone ? 'status' : undefined} className="mt-4 text-body-md text-muted">
          {text}
        </p>

        {isDone ? (
          <ButtonLink href={BLOG_PATH} variant="secondary" isFullWidth className="mt-8">
            {NEWSLETTER_LINKS.toJournal}
          </ButtonLink>
        ) : (
          <>
            {error && (
              <Alert
                tone="error"
                title={
                  error instanceof ApiError && error.status === TOO_MANY
                    ? NEWSLETTER_LINKS.tooMany
                    : NEWSLETTER_LINKS.failed
                }
                className="mt-6 text-left"
              />
            )}
            <Button
              isFullWidth
              isLoading={answer.isPending}
              onClick={() => {
                if (isTokenShaped(token)) answer.mutate(token);
              }}
              className="mt-8"
            >
              {copy.button}
            </Button>
          </>
        )}
      </div>
    </main>
  );
}
