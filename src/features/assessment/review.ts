import { z } from 'zod';

import {
  bmiOf,
  bodyValueSchema,
  cmToFeetInches,
  isHealthyBmi,
  kgToLb,
  type BodyValue,
} from './body';
import { conditionDraftFrom, PRESCRIBED } from './condition';
import {
  ASSESSMENT_HREF,
  QUESTION_SLUGS,
  questionHref,
  RETURN_PARAM,
  RETURN_TO_REVIEW,
  type QuestionKey,
} from './questions';
import { multiChoiceSchema, type Assessment, type Question, type QuestionList } from './schemas';

// P2·09 "Review your answers": each answer written out, grouped by section. Only "Main goal" and
// "Height · weight" are drawn; the other labels and the skipped / not answered copy are ours.

export type ReviewRow = {
  /** Unique within the page (the body question has two rows). */
  id: string;
  label: string;
  /** The answer written out, or "Skipped" / "Prefer not to say" / "Not answered" (see `status`). */
  value: string;
  status: 'answered' | 'skipped' | 'unanswered';
  chip?: string;
  /** The chip in green: a BMI in the healthy range (user). */
  isChipHealthy?: boolean;
  editHref: string;
};

export type ReviewSection = {
  key: string;
  number: number;
  title: string;
  /** Every question in it has an answer (not skipped, not missed). */
  isComplete: boolean;
  answeredCount: number;
  /** One line for the closed section, e.g. "3 past attempts · high blood pressure". */
  summary: string;
  rows: ReviewRow[];
  /** Edit on the closed section: its first question. */
  editHref: string;
};

const ROW_LABELS: Record<QuestionKey, string> = {
  main_goal: 'Main goal',
  body: 'Height · weight',
  tried_before: 'Tried before',
  high_blood_pressure: 'Blood pressure',
  late_eating: 'Late-night eating',
  emotional_eating: 'Eating to cope',
};

// How each question reads in the closed section's one-line summary.
const SUMMARY_NAMES: Record<QuestionKey, string> = {
  main_goal: 'main goal',
  body: 'height and weight',
  tried_before: 'past attempts',
  high_blood_pressure: 'blood pressure',
  late_eating: 'late-night eating',
  emotional_eating: 'emotional eating',
};

const DATE_OF_BIRTH_LABEL = 'Date of birth';
const SKIPPED = 'Skipped';
const PREFER_NOT_TO_SAY = 'Prefer not to say';
const NOT_ANSWERED = 'Not answered';
const NOTHING_YET = 'nothing_yet';
const SUMMARY_SEPARATOR = ' · ';

function isQuestionKey(key: string): key is QuestionKey {
  return key in QUESTION_SLUGS;
}

/** The question, set to come back here after Continue. */
export function editHref(key: QuestionKey) {
  return `${questionHref(key)}?${RETURN_PARAM}=${RETURN_TO_REVIEW}`;
}

function optionLabel(question: Question, value: unknown) {
  return question.options?.find((option) => option.value === String(value))?.label;
}

const lower = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);
const capitalise = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** "14 Mar 1984", read as a calendar date (no time zone shift). */
export function formatDateOfBirth(iso: string) {
  const date = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

const KG_DECIMALS = 1;

/** "170 cm · 105 kg" or "5 ft 7 in · 231 lb", in the units it was typed in. */
function sizeText(body: BodyValue) {
  if (body.units === 'imperial') {
    const { feet, inches } = cmToFeetInches(body.heightCm);
    return `${feet} ft ${inches} in · ${Math.round(kgToLb(body.weightKg))} lb`;
  }
  return `${Math.round(body.heightCm)} cm · ${Number(body.weightKg.toFixed(KG_DECIMALS))} kg`;
}

type Written = { rows: Omit<ReviewRow, 'editHref' | 'status'>[]; summary: string };

/** An answered question, written out for its rows and for the section summary. */
function writeAnswer(
  key: QuestionKey,
  question: Question,
  value: unknown,
  assessment: Assessment,
): Written | null {
  switch (key) {
    case 'body': {
      const body = bodyValueSchema.safeParse(value).data;
      if (!body) return null;
      const size = sizeText(body);
      const bmi = assessment.derived?.bmi ?? bmiOf(body.heightCm, body.weightKg);
      return {
        rows: [
          {
            id: key,
            label: ROW_LABELS.body,
            value: size,
            chip: `BMI ${bmi}`,
            isChipHealthy: isHealthyBmi(bmi),
          },
          {
            id: `${key}-dob`,
            label: DATE_OF_BIRTH_LABEL,
            value: formatDateOfBirth(body.dateOfBirth),
          },
        ],
        summary: `BMI ${bmi}`,
      };
    }
    case 'tried_before': {
      const tried = multiChoiceSchema.safeParse(value).data;
      if (!tried || tried.length === 0) return null;
      const labels = tried.map((v) => optionLabel(question, v) ?? v).join(', ');
      const count = tried.length;
      const summary = tried.includes(NOTHING_YET)
        ? 'nothing tried yet'
        : `${count} past ${count === 1 ? 'attempt' : 'attempts'}`;
      return { rows: [{ id: key, label: ROW_LABELS.tried_before, value: labels }], summary };
    }
    case 'high_blood_pressure': {
      const condition = conditionDraftFrom(value);
      if (condition.answer === null) return null;
      if (condition.answer === 'no') {
        return {
          rows: [
            { id: key, label: ROW_LABELS.high_blood_pressure, value: 'No high blood pressure' },
          ],
          summary: 'no high blood pressure',
        };
      }
      const name = condition.medicationName.trim();
      const medication =
        condition.medication === PRESCRIBED
          ? `on medication${name ? ` (${name})` : ''}`
          : condition.medication === 'no'
            ? 'no medication'
            : condition.medication === 'not_sure'
              ? 'not sure about medication'
              : undefined;
      const parts = ['high blood pressure', medication].filter(Boolean).join(SUMMARY_SEPARATOR);
      return {
        rows: [{ id: key, label: ROW_LABELS.high_blood_pressure, value: capitalise(parts) }],
        summary: parts.replace(/ \(.*\)$/, ''),
      };
    }
    default: {
      // Single choices and the scale: the option's label.
      const label = optionLabel(question, value) ?? z.string().safeParse(value).data;
      if (!label) return null;
      const summary = key === 'main_goal' ? lower(label) : `${SUMMARY_NAMES[key]} ${lower(label)}`;
      return { rows: [{ id: key, label: ROW_LABELS[key], value: label }], summary };
    }
  }
}

/** The review's sections, in the API's order; sections without online questions are left out. */
export function buildReview(questionList: QuestionList, assessment: Assessment): ReviewSection[] {
  const sections = questionList.sections.filter((section) =>
    questionList.questions.some((question) => question.section === section.key),
  );

  return sections.map((section, index) => {
    const questions = questionList.questions
      .filter((question) => question.section === section.key && isQuestionKey(question.key))
      .sort((a, b) => a.position - b.position);

    const rows: ReviewRow[] = [];
    const summaries: string[] = [];
    let answeredCount = 0;

    for (const question of questions) {
      const key = question.key as QuestionKey;
      const answer = assessment.answers.find((a) => a.questionKey === key);
      const href = editHref(key);
      const written =
        answer && !answer.skipped ? writeAnswer(key, question, answer.value, assessment) : null;

      if (written) {
        answeredCount += 1;
        summaries.push(written.summary);
        rows.push(
          ...written.rows.map((row) => ({ ...row, status: 'answered' as const, editHref: href })),
        );
      } else {
        const isSkipped = answer?.skipped ?? false;
        const value = !isSkipped
          ? NOT_ANSWERED
          : question.allowPreferNotToSay
            ? PREFER_NOT_TO_SAY
            : SKIPPED;
        summaries.push(`${SUMMARY_NAMES[key]} ${lower(value)}`);
        rows.push({
          id: key,
          label: ROW_LABELS[key],
          value,
          status: isSkipped ? 'skipped' : 'unanswered',
          editHref: href,
        });
      }
    }

    const firstQuestion = questions[0];
    return {
      key: section.key,
      number: index + 1,
      title: section.title,
      isComplete: answeredCount === questions.length,
      answeredCount,
      summary: capitalise(summaries.join(SUMMARY_SEPARATOR)),
      rows,
      editHref: firstQuestion ? editHref(firstQuestion.key as QuestionKey) : ASSESSMENT_HREF,
    };
  });
}
