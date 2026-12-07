import Image from 'next/image';
import type { ReactNode } from 'react';

import { ComingSoonButton } from './ComingSoonButton';
import { AppleIcon } from './icons';

const GOOGLE_MARK_SIZE = 18;

export type SocialButtonsProps = {
  /** "Sign up" on sign-up, "Continue" on log in. */
  verb: 'Sign up' | 'Continue';
  /** The working Google button, when Google sign-in is set up; otherwise it shows as coming soon. */
  google?: ReactNode;
};

// Google works once its Client ID is set (the auth feature passes its button in `google`).
// TODO(auth): Apple once the API switches it on (it answers 503 provider_not_configured until
// then). Until then it is drawn as designed but announced as coming soon and does nothing.
export function SocialButtons({ verb, google }: SocialButtonsProps) {
  return (
    <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 short:mt-4">
      {google ?? (
        <ComingSoonButton
          variant="secondary"
          className="gap-2"
          leadingIcon={
            <Image
              src="/brand/google-g.svg"
              alt=""
              width={GOOGLE_MARK_SIZE}
              height={GOOGLE_MARK_SIZE}
              className="size-4.5"
            />
          }
        >
          {verb} with Google
        </ComingSoonButton>
      )}
      <ComingSoonButton variant="secondary" className="gap-2" leadingIcon={<AppleIcon />}>
        {verb} with Apple
      </ComingSoonButton>
    </div>
  );
}
