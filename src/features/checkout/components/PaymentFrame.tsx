import type { ReactNode } from 'react';

/** The card that holds 13, 13b and 50. */
export function PaymentFrame({ children }: { children: ReactNode }) {
  return (
    <div className="px-6 pt-6 pb-16 md:px-8 md:pt-16">
      <div className="mx-auto flex max-w-160 flex-col gap-6 rounded-lg border border-border bg-background p-4 md:p-10">
        {children}
      </div>
    </div>
  );
}
