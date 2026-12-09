'use client';

import type { BuiltQuestionKey } from '../questions';

import { AssessmentLoader, ScreenMessage, START_AGAIN } from './AssessmentLoader';
import { QuestionForm } from './QuestionForm';
import { QuestionSkeleton } from './QuestionSkeleton';

/** P2·02–07: loads the question and the saved answers, then shows the question. */
export function QuestionScreen({ questionKey }: { questionKey: BuiltQuestionKey }) {
  return (
    <AssessmentLoader skeleton={<QuestionSkeleton />}>
      {({ questionList, assessment }) => {
        const question = questionList.questions.find((q) => q.key === questionKey);
        if (!question) {
          return (
            <ScreenMessage
              tone="error"
              title="This question isn't available"
              body="Please start the assessment again."
              action={START_AGAIN}
            />
          );
        }
        return (
          <QuestionForm
            key={questionKey}
            questionKey={questionKey}
            question={question}
            questionList={questionList}
            assessment={assessment}
          />
        );
      }}
    </AssessmentLoader>
  );
}
