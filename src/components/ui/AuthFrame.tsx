import { Fragment, type ReactNode } from 'react';

import { AuthTopLinkProvider } from './AuthTopLink';
import { FitColumn } from './FitColumn';
import { Logo } from './Logo';
import { PageEntrance } from './PageEntrance';

export type AuthFrameProps = {
  /** Desktop brand panel (see AuthSidePanel); hidden below 1200px. */
  sidePanel: ReactNode;
  /** The switch link, e.g. "Already have an account? Log in": AuthCard shows it in its eyebrow row. */
  topLink: { href: string; label: string };
  /** Footer parts under the card on desktop, joined with a middle dot. */
  footer: readonly string[];
  children: ReactNode;
};

/**
 * Page frame for the sign-up and log-in flows: side panel from 1200px, navy header bar below.
 * From 1200px it fills exactly one screen (`data-fit-viewport` scales it with the height, see
 * globals.css). Neither part scrolls: FitColumn shrinks the form when an error makes it too tall.
 * The switch link sits on the eyebrow's row, at the card's right edge (user), via AuthTopLink.
 */
export function AuthFrame({ sidePanel, topLink, footer, children }: AuthFrameProps) {
  return (
    <div
      data-fit-viewport
      className="flex min-h-screen flex-col bg-surface lg:h-dvh lg:min-h-0 lg:flex-row lg:overflow-hidden"
    >
      <header className="flex h-18 shrink-0 items-center bg-brand px-6 md:px-8 lg:hidden">
        <Logo className="h-8" />
      </header>
      {sidePanel}
      <FitColumn className="flex-1 px-6 pt-6 pb-10 md:px-8 md:pt-12 lg:overflow-y-auto lg:px-12 lg:pb-6 short:pt-6 short:pb-4">
        {/* Keeps the card where it was drawn, below the space the link row used to take. */}
        <main className="mx-auto flex w-full max-w-140 flex-1 flex-col lg:mt-13 short:mt-9">
          <AuthTopLinkProvider value={topLink}>
            <PageEntrance className="flex flex-1 flex-col">{children}</PageEntrance>
          </AuthTopLinkProvider>
        </main>
        <footer className="mx-auto mt-10 hidden w-full max-w-140 text-eyebrow font-bold text-muted uppercase lg:block short:mt-4">
          {footer.map((part, index) => (
            <Fragment key={part}>
              {index > 0 && <span aria-hidden="true"> · </span>}
              {part}
            </Fragment>
          ))}
        </footer>
      </FitColumn>
    </div>
  );
}
