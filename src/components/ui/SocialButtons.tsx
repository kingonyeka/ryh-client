import Image from 'next/image';

import { Button } from './Button';
import { AppleIcon } from './icons';

const GOOGLE_MARK_SIZE = 18;

export type SocialButtonsProps = {
  /** "Sign up" on sign-up, "Continue" on log in. */
  verb: 'Sign up' | 'Continue';
};

// TODO(auth): wire to Google / Apple sign-in once the frontend auth strategy is decided.
// Until then these render as designed but do nothing.
export function SocialButtons({ verb }: SocialButtonsProps) {
  return (
    <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
      <Button
        variant="secondary"
        size="md"
        className="gap-2"
        leadingIcon={
          <Image
            src="/brand/google-g.svg"
            alt=""
            width={GOOGLE_MARK_SIZE}
            height={GOOGLE_MARK_SIZE}
          />
        }
      >
        {verb} with Google
      </Button>
      <Button variant="secondary" size="md" className="gap-2" leadingIcon={<AppleIcon />}>
        {verb} with Apple
      </Button>
    </div>
  );
}
