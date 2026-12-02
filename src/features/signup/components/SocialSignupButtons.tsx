import Image from 'next/image';

import { AppleIcon } from '@/components/ui/icons';
import { Button } from '@/components/ui/Button';

const GOOGLE_MARK_SIZE = 18;

// TODO(auth): wire to Google / Apple sign-in once the frontend auth strategy is decided.
// Until then these render as designed but do nothing.
export function SocialSignupButtons() {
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
        Sign up with Google
      </Button>
      <Button variant="secondary" size="md" className="gap-2" leadingIcon={<AppleIcon />}>
        Sign up with Apple
      </Button>
    </div>
  );
}
