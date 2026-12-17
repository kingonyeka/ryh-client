import { BOOK_HREF } from '../constants';

import { QuestionHeader } from './QuestionHeader';

/** P2·01–09 header: logo, "Private health assessment", Help and Skip to booking. */
export function AssessmentHeader() {
  return (
    <QuestionHeader
      title="Private health assessment"
      exit={{ label: 'Skip to booking', href: BOOK_HREF }}
    />
  );
}
