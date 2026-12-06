/** Ids that tie a form control to its hint and error, for `aria-describedby`. */
export function describedByIds(
  inputId: string,
  { hint, error, describedBy }: { hint?: unknown; error?: string; describedBy?: string },
) {
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  return {
    hintId,
    errorId,
    describedBy: [describedBy, hintId, errorId].filter(Boolean).join(' ') || undefined,
  };
}

/** Shared look of text inputs, selects and text areas (TextField's, with its focus ring). */
export const CONTROL_CLASSES =
  'w-full rounded-md border border-border-field bg-background px-4 text-base text-heading placeholder:text-muted focus:border-border-focus focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:bg-disabled disabled:text-on-disabled';

export const CONTROL_ERROR_CLASSES = 'border-error-field focus:border-error-field';
