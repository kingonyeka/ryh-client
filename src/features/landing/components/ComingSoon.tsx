import { ButtonLink } from '@/components/ui/ButtonLink';
import { SIGNUP_ROUTES } from '@/features/signup';

/** Temporary home page until the landing page is designed: a way into sign-up. */
export function ComingSoon() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
      <h1 className="text-h1-mobile font-bold text-ink-600 lg:text-h1">Coming soon</h1>
      <ButtonLink href={SIGNUP_ROUTES.details} className="mt-6">
        Sign up
      </ButtonLink>
    </main>
  );
}
