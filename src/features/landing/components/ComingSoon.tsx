import { ButtonLink } from '@/components/ui/ButtonLink';
import { SIGNUP_ROUTES } from '@/features/signup';

type ComingSoonProps = {
  /** The page's name, for a page that isn't built yet. Without it: the temporary home page. */
  title?: string;
};

/** Placeholder for a public page that isn't built yet, with a way into sign-up. */
export function ComingSoon({ title }: ComingSoonProps) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
      <h1 className="text-h1-mobile font-bold text-heading md:text-h1">{title ?? 'Coming soon'}</h1>
      {title && <p className="mt-2 text-body text-muted">This page is coming soon.</p>}
      <ButtonLink href={SIGNUP_ROUTES.details} className="mt-6">
        Sign up
      </ButtonLink>
    </main>
  );
}
