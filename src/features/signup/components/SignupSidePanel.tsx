import { Logo } from '@/components/ui/Logo';

import { SignupStepper } from './SignupStepper';

const STEPS_LABEL_ID = 'signup-steps-label';

/** Desktop-only brand panel. Text only, no headings: the card title is the page's one <h1>. */
export function SignupSidePanel() {
  return (
    <aside className="hidden w-130 shrink-0 flex-col bg-brand px-14 pt-11 pb-20 lg:flex">
      <Logo />
      <p className="mt-23 text-caption font-bold text-on-brand-muted uppercase">
        Your next chapter
      </p>
      <p className="mt-5 text-tagline font-bold text-on-brand">
        Your health.
        <br />
        Your next chapter.
      </p>
      <p className="mt-12 max-w-90 text-body-lg text-on-brand-muted">
        Create your account to take the free assessment, book a consultation or start a course.
      </p>
      <p id={STEPS_LABEL_ID} className="mt-21 text-body font-bold text-on-brand">
        A simple start to better health
      </p>
      <div className="mt-5">
        <SignupStepper labelledBy={STEPS_LABEL_ID} />
      </div>
      <p className="mt-auto max-w-48 pt-12 text-body-sm text-on-brand-muted">
        HIPAA-protected. Your privacy always comes first.
      </p>
    </aside>
  );
}
