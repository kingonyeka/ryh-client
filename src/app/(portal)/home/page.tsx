import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Home',
};

// Placeholder until the portal home flow (SU·08 dashboard) is built.
export default function PortalHomePage() {
  return (
    <main className="min-h-screen bg-surface px-6 py-12 lg:px-20">
      <h1 className="text-h1-mobile font-bold text-ink-600 lg:text-h1">Welcome</h1>
      <p className="mt-2 text-body-lg text-slate-600">
        Your account is ready. Nothing booked yet, so here&apos;s the best place to start.
      </p>
    </main>
  );
}
