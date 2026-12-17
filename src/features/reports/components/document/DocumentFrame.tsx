import type { ReactNode } from 'react';

import { BackToReports } from '../ReportBar';

/** The document pages' own shell while there's no document to show. */
export function DocumentFrame({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-navy-100">
      <header className="border-b border-border bg-background px-6 py-4 md:px-8">
        <BackToReports />
      </header>
      <main className="mx-auto w-full max-w-212 flex-1 px-6 py-6">
        <h1 className="sr-only">{title}</h1>
        {children}
      </main>
    </div>
  );
}
