'use client';

import Link from 'next/link';
import { createContext, use, type ReactNode } from 'react';

export type AuthTopLinkValue = { href: string; label: string };

const AuthTopLinkContext = createContext<AuthTopLinkValue | null>(null);

/** Set by AuthFrame: the flow's switch link ("New here? Sign up" / "Already have an account? Log in"). */
export function AuthTopLinkProvider({
  value,
  children,
}: {
  value: AuthTopLinkValue;
  children: ReactNode;
}) {
  return <AuthTopLinkContext value={value}>{children}</AuthTopLinkContext>;
}

/** The switch link, shown at the end of AuthCard's eyebrow row from 1200px (user: one line). */
export function AuthTopLink() {
  const link = use(AuthTopLinkContext);
  if (!link) return null;

  return (
    <nav aria-label="Account" className="hidden shrink-0 lg:block">
      <Link
        href={link.href}
        className="rounded-sm text-body-sm font-bold text-heading hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
      >
        {link.label}
      </Link>
    </nav>
  );
}
