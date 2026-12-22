'use client';

import { ButtonLink } from '@/components/ui/ButtonLink';
import { CheckCircleIcon, DocumentIcon, PlayCircleIcon } from '@/components/ui/icons';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { useQuizzes, type Enrolment, type Quiz, type QuizList } from '@/features/enrollment';
import { formatDay, formatTime } from '@/lib/dates';

import { HOW_QUIZZES } from '../../content';
import { COACHING_HREFS, LATER_PAGES } from '../../links';
import { EmptyTab, StartsSoonCard } from '../shared/EmptyTab';
import { FactRows, InfoNote, LaterAction, Pill } from '../shared/parts';
import { SideCard, TabCard, TAB_GRID } from '../shared/TabLayout';
import { TabQuery } from '../shared/TabQuery';
import { WeekSection, type WeekRowProps } from '../shared/WeekList';

const COMING_UP_SHOWN = 3;
// At least as wide as the design's buttons, and never wrapped ("Continue assignment", newest fixes).
const BUTTON = 'whitespace-nowrap md:min-w-46';
const MINUTES = 4;
const OPEN = new Set(['open', 'in_progress']);
const TAKEN = new Set(['passed', 'not_passed']);

/** "2 attempts left", "Last attempt" or nothing when they can retake as often as they like. */
function attemptsNote(quiz: Quiz) {
  if (quiz.attemptsLeft === null || quiz.attemptsLeft === undefined) return undefined;
  if (quiz.attemptsLeft === 1) return 'last attempt';
  return `${quiz.attemptsLeft} attempts left`;
}

function openRow(quiz: Quiz): WeekRowProps {
  const isStarted = quiz.state === 'in_progress';
  return {
    week: quiz.week,
    tone: 'now',
    title: quiz.title,
    detail: [
      `${quiz.questionCount} questions`,
      quiz.timeLimitMinutes ? `${quiz.timeLimitMinutes}-minute limit` : `about ${MINUTES} minutes`,
      attemptsNote(quiz),
      quiz.closesAt ? `closes ${formatDay(quiz.closesAt)}` : undefined,
    ]
      .filter(Boolean)
      .join(' · '),
    aside: (
      <>
        <Pill tone="info">{isStarted ? 'In progress' : 'Open'}</Pill>
        <LaterAction href={LATER_PAGES.quiz?.(quiz.week)} className={BUTTON}>
          {isStarted ? 'Continue quiz' : 'Start quiz'}
        </LaterAction>
      </>
    ),
  };
}

function takenRow(quiz: Quiz): WeekRowProps {
  const isPassed = quiz.state === 'passed';
  const tries = quiz.attempts > 1 ? ` (${quiz.attempts} tries)` : '';
  // Out of attempts: their best answers can still be reviewed.
  const canRetake = !isPassed && quiz.attemptsLeft !== 0;
  return {
    week: quiz.week,
    tone: 'done',
    title: quiz.title,
    detail: `${quiz.bestCorrect ?? 0} of ${quiz.questionCount} correct${tries}`,
    aside: (
      <>
        <Pill tone={isPassed ? 'success' : 'warning'}>
          {isPassed ? 'Passed' : 'Not passed'} · {quiz.bestScorePercent ?? 0}%
        </Pill>
        <LaterAction
          href={LATER_PAGES.quiz?.(
            quiz.week,
            canRetake ? undefined : (quiz.lastAttemptId ?? undefined),
          )}
          variant="secondary"
          className={BUTTON}
        >
          {canRetake ? 'Retake quiz' : 'Review answers'}
        </LaterAction>
      </>
    ),
  };
}

function laterRow(quiz: Quiz): WeekRowProps {
  return {
    week: quiz.week,
    tone: 'locked',
    title: quiz.title,
    detail: quiz.opensAt
      ? `Opens after the live class on ${formatDay(quiz.opensAt)}`
      : 'Opens with its week',
    aside: <Pill tone="neutral">Opens with week</Pill>,
  };
}

function ScoresCard({ list }: { list: QuizList }) {
  const { stats } = list;
  const best = stats.best?.percent ?? null;
  return (
    <SideCard
      id="quiz-scores-title"
      icon={CheckCircleIcon}
      title="Your quiz scores"
      lead="Quizzes help you and Dr. Dieter see what to revisit. They never affect your place in the program."
    >
      <p className="mt-5 flex justify-between text-body-sm font-semibold text-heading">
        {stats.passed} of {stats.total} passed
        {stats.averagePercent !== null && (
          <span className="text-accent">{stats.averagePercent}% avg</span>
        )}
      </p>
      <ProgressBar
        value={stats.passed}
        max={stats.total || 1}
        label="Quizzes passed"
        valueText={`${stats.passed} of ${stats.total} passed`}
        className="mt-2 h-2 bg-navy-100"
      />
      <div className="mt-2">
        <FactRows
          rows={[
            [
              'Best score',
              best === null
                ? '–'
                : `${best}%${stats.best?.week ? ` · Week ${stats.best.week}` : ''}`,
            ],
            ['Retakes used', String(stats.retakesUsed)],
            ['Next quiz closes', stats.nextClosesAt ? formatDay(stats.nextClosesAt) : '–'],
          ]}
        />
      </div>
      <InfoNote>Missed a question? The review explains every answer when you finish.</InfoNote>
    </SideCard>
  );
}

function QuizzesView({ list, enrolment }: { list: QuizList; enrolment: Enrolment }) {
  const quizzes = list.quizzes;
  // Retakes are open-ended unless a quiz sets a number of attempts.
  const canAlwaysRetake = quizzes.every(({ maxAttempts }) => maxAttempts == null);
  const retakes = canAlwaysRetake ? 'retake any time' : 'limited retakes';
  const lead = `${quizzes[0]?.questionCount ?? 5} questions each · about ${MINUTES} minutes · pass with ${quizzes[0]?.passPercent ?? 80}% or more · ${retakes}`;
  const title = `${quizzes.length} weekly quizzes`;

  if (quizzes.every(({ state }) => state === 'opens_with_week')) {
    const firstOpens = quizzes[0]?.opensAt;
    return (
      <div className={TAB_GRID}>
        <TabCard id="quizzes-title" title={title} lead={lead}>
          <EmptyTab
            icon={CheckCircleIcon}
            title="No quizzes yet"
            lead={`Week 1's quiz opens right after the first live class${firstOpens ? ` on ${formatDay(firstOpens)}` : ''}. Each quiz has ${quizzes[0]?.questionCount ?? 5} questions, takes about ${MINUTES} minutes${canAlwaysRetake ? ' and can be retaken any time' : ''}.`}
            actions={
              <>
                <ButtonLink href={COACHING_HREFS.schedule} variant="primary" size="md">
                  View schedule
                </ButtonLink>
                <ButtonLink href={COACHING_HREFS.overview} variant="secondary" size="md">
                  Back to overview
                </ButtonLink>
              </>
            }
            steps={[
              { icon: PlayCircleIcon, ...HOW_QUIZZES[0] },
              { icon: CheckCircleIcon, ...HOW_QUIZZES[1] },
              { icon: DocumentIcon, ...HOW_QUIZZES[2] },
            ]}
          />
        </TabCard>
        <StartsSoonCard
          enrolment={enrolment}
          first={
            firstOpens
              ? ['First quiz opens', `${formatDay(firstOpens)} · ${formatTime(firstOpens)}`]
              : undefined
          }
        />
      </div>
    );
  }

  return (
    <div className={TAB_GRID}>
      <TabCard id="quizzes-title" title={title} lead={lead}>
        <WeekSection
          label="Open now"
          rows={quizzes.filter(({ state }) => OPEN.has(state)).map(openRow)}
        />
        <WeekSection
          label="Completed"
          rows={quizzes
            .filter(({ state }) => TAKEN.has(state))
            .map(takenRow)
            .reverse()}
        />
        <WeekSection
          label="Coming up"
          rows={quizzes.filter(({ state }) => state === 'opens_with_week').map(laterRow)}
          limit={COMING_UP_SHOWN}
          noun="quizzes"
        />
      </TabCard>
      <ScoresCard list={list} />
    </div>
  );
}

/** The Quizzes tab (MT·14, MT·15 before the first class). */
export function QuizzesTab() {
  return (
    <TabQuery what="your quizzes" query={useQuizzes}>
      {(list, enrolment) => <QuizzesView list={list} enrolment={enrolment} />}
    </TabQuery>
  );
}
