import type { MouseEvent } from 'react';

import { Button } from '@/components/ui/Button';

type SignInLinkOptionProps = {
  isPending: boolean;
  /** LI·02 and LI·03 drop the explainer line while an error is showing. */
  isExplainerShown: boolean;
  onRequest: (event: MouseEvent<HTMLButtonElement>) => void;
};

/** "or skip the password" + "Email me a sign-in link" at the bottom of the log-in form. */
export function SignInLinkOption({
  isPending,
  isExplainerShown,
  onRequest,
}: SignInLinkOptionProps) {
  return (
    <>
      <p className="mt-5 text-caption text-muted md:text-center short:mt-3">or skip the password</p>
      <Button
        variant="secondary"
        isFullWidth
        className="mt-5 text-label short:mt-3"
        isLoading={isPending}
        loadingLabel="Sending…"
        onClick={onRequest}
      >
        Email me a sign-in link
      </Button>
      {isExplainerShown && (
        <p className="mt-5 text-caption text-muted md:text-center">
          No password needed. We&apos;ll email you a secure one-time link.
        </p>
      )}
    </>
  );
}
