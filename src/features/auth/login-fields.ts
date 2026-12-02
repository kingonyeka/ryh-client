export type FieldName = 'email' | 'password';
export type FieldErrors = Partial<Record<FieldName, string>>;

/** The log-in form's fields in page order: focus goes to the first invalid one. */
export const FIELD_NAMES: readonly FieldName[] = ['email', 'password'];

export function focusFirstInvalid(form: HTMLFormElement | null, errors: FieldErrors) {
  const firstInvalid = FIELD_NAMES.find((name) => errors[name]);
  const field = firstInvalid && form?.elements.namedItem(firstInvalid);
  // istanbul ignore else -- the named fields are always inputs; the check satisfies the DOM types.
  if (field instanceof HTMLInputElement) field.focus();
}
