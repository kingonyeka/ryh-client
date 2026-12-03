import Image from 'next/image';

import { ComingSoonButton } from './ComingSoonButton';
import { AppleIcon } from './icons';

const GOOGLE_MARK_SIZE = 18;

export type SocialButtonsProps = {
  /** "Sign up" on sign-up, "Continue" on log in. */
  verb: 'Sign up' | 'Continue';
};

// TODO(auth): Google once its sign-in script and Client ID are approved (POST /auth/google);
// Apple once the API switches it on (it answers 503 provider_not_configured until then).
// Until then both are drawn as designed but announced as coming soon and do nothing.
export function SocialButtons({ verb }: SocialButtonsProps) {
  return (
    <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 short:mt-4">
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
      <ComingSoonButton variant="secondary" className="gap-2" leadingIcon={<AppleIcon />}>
        {verb} with Apple
      </ComingSoonButton>
    </div>
  );
}
