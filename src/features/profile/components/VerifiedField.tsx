import { useId } from 'react';

type VerifiedFieldProps = {
  label: string;
  /** Already masked; null when the member hasn't added one. */
  value: string | null;
  /** Adds "Verified" after the value (email and mobile; names have no such check). */
  isVerified?: boolean;
};

/**
 * A personal detail shown like a field but not editable here (names are fixed; changing a contact
 * detail needs a verified code, which isn't designed yet). Plain text rather than a read-only
 * input, so it isn't tabbed to.
 */
export function VerifiedField({ label, value, isVerified = false }: VerifiedFieldProps) {
  const labelId = useId();

  return (
    <div role="group" aria-labelledby={labelId} className="flex flex-col">
      <span id={labelId} className="text-body font-bold text-heading">
        {label}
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
