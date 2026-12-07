import { AuthSidePanel } from '@/components/ui/AuthSidePanel';

import { SignupStepper } from './SignupStepper';

const STEPS_LABEL_ID = 'signup-steps-label';

export function SignupSidePanel() {
  return (
    <AuthSidePanel
      tone="brand-deep"
      eyebrow="Your next chapter"
      tagline={
        <>
          Your health.
          <br />
          Your next chapter.
        </>
      }
      intro="Create your account to take the free assessment, book a consultation or start a course."
      listLabelId={STEPS_LABEL_ID}
      listLabel="A simple start to better health"
    >
      <SignupStepper labelledBy={STEPS_LABEL_ID} />
    </AuthSidePanel>
  );
}
