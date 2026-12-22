'use client';

import { ButtonLink } from '@/components/ui/ButtonLink';
import { MessageIcon, PencilIcon, VideoIcon } from '@/components/ui/icons';
import { ProgressBar } from '@/components/ui/ProgressBar';
import {
  useAssignments,
  type Assignment,
  type AssignmentList,
  type Enrolment,
} from '@/features/enrollment';
import { formatDay } from '@/lib/dates';

import { HOW_ASSIGNMENTS } from '../../content';
import { COACHING_HREFS, LATER_PAGES } from '../../links';
import { EmptyTab, StartsSoonCard } from '../shared/EmptyTab';
import { FactRows, InfoNote, LaterAction, Pill } from '../shared/parts';
import { SideCard, TabCard, TAB_GRID } from '../shared/TabLayout';
import { TabQuery } from '../shared/TabQuery';
import { WeekSection, type WeekRowProps } from '../shared/WeekList';

const HOUR_MS = 3_600_000;
const COMING_UP_SHOWN = 3;
// At least as wide as the design's buttons, and never wrapped ("Continue assignment", newest fixes).
const BUTTON = 'whitespace-nowrap md:min-w-46';

const hoursBetween = (from: string, to: string) =>
  Math.max(1, Math.round((Date.parse(to) - Date.parse(from)) / HOUR_MS));

function dueRow(item: Assignment): WeekRowProps {
  return {
    week: item.week,
    tone: 'now',
    title: item.title,
    detail: `About ${item.minutes} min${item.state === 'draft' ? ' · draft saved' : ''}`,
    aside: (
      <>
        {item.dueAt && <Pill tone="warning">Due {formatDay(item.dueAt)}</Pill>}
        <LaterAction href={LATER_PAGES.assignment?.(item.week)} className={BUTTON}>
          {item.state === 'draft' ? 'Continue assignment' : 'Start assignment'}
        </LaterAction>
      </>
    ),
  };
}

function doneRow(item: Assignment): WeekRowProps {
  const isReviewed = item.state === 'reviewed';
  const submitted = item.submittedAt ? `Submitted ${formatDay(item.submittedAt)}` : 'Submitted';
  let review = ' · Dr. Dieter reviews within 48 hours';
  if (isReviewed) {
    review =
      item.submittedAt && item.reviewedAt
        ? ` · reviewed in ${hoursBetween(item.submittedAt, item.reviewedAt)} hours`
        : '';
  }
  return {
    week: item.week,
    tone: 'done',
    title: item.title,
    detail: `${submitted}${review}${item.late ? ' · late' : ''}`,
    aside: (
      <>
        <Pill tone={isReviewed ? 'success' : 'info'}>{isReviewed ? 'Reviewed' : 'Submitted'}</Pill>
        <LaterAction
          href={LATER_PAGES.assignment?.(item.week)}
          variant="secondary"
          className={BUTTON}
        >
          {isReviewed ? 'View feedback' : 'View submission'}
        </LaterAction>
      </>
    ),
  };
}

function laterRow(item: Assignment): WeekRowProps {
  return {
    week: item.week,
    tone: 'locked',
    title: item.title,
    detail: item.opensAt
      ? `Opens ${formatDay(item.opensAt)} after the live class`
      : 'Opens with its week',
    aside: <Pill tone="neutral">Opens with week</Pill>,
  };
}

function ProgressCard({ list }: { list: AssignmentList }) {
  const { stats } = list;
  const percent = stats.total ? Math.round((stats.reviewed / stats.total) * 100) : 0;
  return (
    <SideCard
      id="assignment-progress-title"
      icon={PencilIcon}
      title="Your progress"
      lead={`${stats.reviewed} of ${stats.total} reviewed. Keep the streak going this week.`}
    >
      <p className="mt-5 flex justify-between text-body-sm font-semibold text-heading">
        {stats.reviewed} of {stats.total} reviewed
        <span className="text-accent">{percent}%</span>
      </p>
      <ProgressBar
        value={stats.reviewed}
        max={stats.total || 1}
        label="Assignments reviewed"
        valueText={`${stats.reviewed} of ${stats.total} reviewed`}
        className="mt-2 h-2 bg-navy-100"
      />
      <div className="mt-2">
        <FactRows
          rows={[
            ['Submitted on time', `${stats.onTime} of ${stats.submitted}`],
            [
              'Average review time',
              stats.averageReviewHours === null ? '–' : `${stats.averageReviewHours} hours`,
            ],
            ['Next due', stats.nextDueAt ? formatDay(stats.nextDueAt) : '–'],
          ]}
        />
      </div>
      <InfoNote>
        Late submissions are fine. Dr. Dieter still reviews them, just mention why in your note.
      </InfoNote>
    </SideCard>
  );
}

function AssignmentsView({ list, enrolment }: { list: AssignmentList; enrolment: Enrolment }) {
  const items = list.assignments;
  const isEmpty = items.every(({ state }) => state === 'opens_with_week');
  const first = items[0];
  const lead = 'One short task each week · Dr. Dieter reviews every submission within 48 hours';

  if (isEmpty) {
    const firstClass = enrolment.weeks.find(({ week }) => week === 1)?.classAt;
    return (
      <div className={TAB_GRID}>
        <TabCard id="assignments-title" title={`${items.length} weekly assignments`} lead={lead}>
          <EmptyTab
            icon={PencilIcon}
            title="No assignments yet"
            lead={`Your first assignment opens after the Week 1 live class${firstClass ? ` on ${formatDay(firstClass)}` : ''}. Each one takes about ${first?.minutes ?? 15} minutes, and Dr. Dieter reviews it within 48 hours.`}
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
              { icon: VideoIcon, ...HOW_ASSIGNMENTS[0] },
              { icon: PencilIcon, ...HOW_ASSIGNMENTS[1] },
              { icon: MessageIcon, ...HOW_ASSIGNMENTS[2] },
            ]}
          />
        </TabCard>
        <StartsSoonCard
          enrolment={enrolment}
          first={first?.dueAt ? ['First assignment due', formatDay(first.dueAt)] : undefined}
        />
      </div>
    );
  }

  return (
    <div className={TAB_GRID}>
      <TabCard id="assignments-title" title={`${items.length} weekly assignments`} lead={lead}>
        <WeekSection label="Due this week" rows={list.dueThisWeek.map(dueRow)} />
        <WeekSection
          label="Waiting for review"
          rows={items.filter(({ state }) => state === 'submitted').map(doneRow)}
        />
        <WeekSection
          label="Reviewed"
          rows={items
            .filter(({ state }) => state === 'reviewed')
            .map(doneRow)
            .reverse()}
        />
        <WeekSection
          label="Coming up"
          rows={items.filter(({ state }) => state === 'opens_with_week').map(laterRow)}
          limit={COMING_UP_SHOWN}
          noun="assignments"
        />
      </TabCard>
      <ProgressCard list={list} />
    </div>
  );
}

/** The Assignments tab (MT·12, MT·13 before the first class). */
export function AssignmentsTab() {
  return (
    <TabQuery what="your assignments" query={useAssignments}>
      {(list, enrolment) => <AssignmentsView list={list} enrolment={enrolment} />}
    </TabQuery>
  );
}
