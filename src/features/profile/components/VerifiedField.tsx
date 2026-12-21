import { useId, type ReactNode } from 'react';

type VerifiedFieldProps = {
  label: string;
  /** Already masked; null when the member hasn't added one. */
  value: string | null;
  /** Adds "Verified" after the value (email and mobile; names have no such check). */
  isVerified?: boolean;
  /** "Change" beside the label (email and mobile). */
  action?: ReactNode;
};

/**
 * A personal detail shown like a field but not typed into here (names are fixed; email and mobile
 * change through a dialog with a code). Plain text rather than a read-only input, so it isn't
 * tabbed to.
 */
export function VerifiedField({ label, value, isVerified = false, action }: VerifiedFieldProps) {
  const labelId = useId();

  return (
    <div role="group" aria-labelledby={labelId} className="flex flex-col">
      <span className="flex items-baseline justify-between gap-3">
        <span id={labelId} className="text-body font-bold text-heading">
          {label}
        </span>
        {action}
      </span>
      <p className="mt-2 flex h-12 items-center truncate rounded-md border border-border-field bg-background px-4 text-base text-heading">
        {value === null ? (
          <span className="text-muted">Not added</span>
        ) : (
          <>
            {value}
            {isVerified && ' Verified'}
          </>
        )}
      </p>
    </div>
  );
}
