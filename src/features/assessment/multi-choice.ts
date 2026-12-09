import type { QuestionOption } from './schemas';

/** "Nothing yet" can only be chosen on its own (references/api-reference.md → tried_before). */
export const EXCLUSIVE_OPTION = 'nothing_yet';

/** The new selection after ticking or unticking `option`, in the options' order. */
export function toggleOption(
  options: readonly QuestionOption[],
  selected: readonly string[],
  option: string,
  isChecked: boolean,
) {
  let next: string[];
  if (!isChecked) next = selected.filter((value) => value !== option);
  else if (option === EXCLUSIVE_OPTION) next = [option];
  else next = [...selected.filter((value) => value !== EXCLUSIVE_OPTION), option];
  return options.map((o) => o.value).filter((value) => next.includes(value));
}
