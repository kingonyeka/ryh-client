import Link from 'next/link';
import type { ReactNode } from 'react';

const HOME_HREF = '/home';

/** The top of My notes: "Home / My notes", the title and the page's two buttons. */
export function NotesHeader({ children }: { children?: ReactNode }) {
  return (
    <>
      <nav aria-label="Breadcrumb">
        <ol className="flex items-center gap-2 text-caption text-muted">
          <li className="flex items-center gap-2">
            <Link
              href={HOME_HREF}
              className="rounded-sm font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              Home
            </Link>
            <span aria-hidden="true">/</span>
          </li>
          <li aria-current="page">My notes</li>
        </ol>
      </nav>
      <div className="mt-4 flex flex-col gap-5 md:flex-row md:items-end md:justify-between md:gap-8">
        <div>
          <h1 className="text-h1-mobile text-heading md:text-tagline">My notes</h1>
          <p className="mt-2 text-body-md text-muted">
            Notes from your lessons, coaching classes and consultations. Click a time to go back to
            that moment.
          </p>
        </div>
        {children && (
          <div className="flex shrink-0 flex-col gap-3 md:flex-row *:md:w-40 *:lg:w-46">
            {children}
          </div>
        )}
      </div>
    </>
  );
}
