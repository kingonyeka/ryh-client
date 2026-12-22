'use client';

import { useState } from 'react';

import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { LockIcon, ReportIcon } from '@/components/ui/icons';
import { SearchField } from '@/components/ui/SearchField';
import { SelectField } from '@/components/ui/SelectField';
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';
import { useLatestAssessment } from '@/features/assessment';
import { BOOK_CONSULTATION_HREF } from '@/features/checkout';
import { useNow } from '@/hooks/useNow';
import { useRequireAccount } from '@/hooks/useRequireAccount';

import { useReports } from '../hooks/useReports';
import { REPORTS_HREF } from '../links';
import {
  ALL_DATES,
  DATE_FILTERS,
  filterItems,
  groupByMonth,
  reportItems,
  type ReportItem,
} from '../report-list';
import { ReportRow } from './ReportRow';
import { ReportError } from './ReportStates';

const BOX_CLASSES = 'divide-y divide-border rounded-lg border border-border bg-background';
const SKELETON_ROWS = 3;

function ListSkeleton() {
  return (
    <SkeletonGroup label="Loading your reports" className="mt-6">
      <div className="flex gap-4">
        <Skeleton tone="page" className="h-11 w-75" />
        <Skeleton tone="page" className="h-11 w-28" />
      </div>
      <div className={`mt-6 ${BOX_CLASSES}`}>
        {Array.from({ length: SKELETON_ROWS }, (_, index) => (
          <div key={index} className="flex items-center gap-4 p-5">
            <Skeleton className="hidden size-11 md:block" />
            <div className="flex-1">
              <Skeleton className="h-6 w-72 max-w-full" />
              <Skeleton className="mt-2 h-4 w-56 max-w-full rounded-sm" />
              <Skeleton className="mt-2 h-8 w-40" />
            </div>
            <Skeleton className="hidden h-10 w-30 md:block" />
          </div>
        ))}
      </div>
    </SkeletonGroup>
  );
}

function EmptyList() {
  return (
    <div className="mt-6 flex flex-col items-center rounded-lg border border-border bg-background px-6 py-12 text-center">
      <span
        aria-hidden="true"
        className="flex size-14 items-center justify-center rounded-full bg-orange-50 text-orange-700"
      >
        <ReportIcon className="size-6" />
      </span>
      <h2 className="mt-4 text-subheading text-heading">No reports yet</h2>
      <p className="mt-1 max-w-110 text-body text-muted">
        Your assessment summary and Dr. Dieter&apos;s report from each consultation appear here.
      </p>
      <div className="mt-6 flex flex-col gap-3 md:flex-row">
        <ButtonLink href="/assessment" size="md">
          Take the assessment
        </ButtonLink>
        <ButtonLink href={BOOK_CONSULTATION_HREF} variant="secondary" size="md">
          Book a consultation
        </ButtonLink>
      </div>
    </div>
  );
}

function ReportList({ items, now }: { items: ReportItem[]; now: Date }) {
  const [search, setSearch] = useState('');
  const [dates, setDates] = useState<string>(ALL_DATES);
  const found = filterItems(items, { search, dates, now });

  return (
    <>
      <div className="mt-6 flex flex-col gap-3 md:flex-row md:gap-4">
        <SearchField
          label="Search reports"
          placeholder="Search reports"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="md:w-75"
          inputClassName="h-11"
        />
        <SelectField
          label="Dates"
          labelClassName="sr-only"
          options={DATE_FILTERS}
          value={dates}
          onChange={(event) => setDates(event.target.value)}
          className="md:w-44 [&>div]:mt-0"
          selectClassName="h-11 text-label"
        />
      </div>
      <p role="status" className="sr-only">
        {found.length === 1 ? '1 report' : `${found.length} reports`}
      </p>
      {found.length === 0 ? (
        <div className="mt-6 rounded-lg border border-border bg-background px-6 py-10 text-center">
          <p className="text-body font-semibold text-heading">No reports match</p>
          <Button
            variant="secondary"
            size="sm"
            className="mt-4"
            onClick={() => {
              setSearch('');
              setDates(ALL_DATES);
            }}
          >
            Show all reports
          </Button>
        </div>
      ) : (
        groupByMonth(found, now).map(({ month, isThisMonth, items: rows }) => (
          <section key={month} aria-label={month} className="mt-6">
            {/* RP·01: this month's reports have no heading over them. */}
            <h2 className={isThisMonth ? 'sr-only' : 'mb-3 text-overline text-muted uppercase'}>
              {month}
            </h2>
            <ul className={BOX_CLASSES}>
              {rows.map((item) => (
                <ReportRow key={item.id} item={item} />
              ))}
            </ul>
          </section>
        ))
      )}
      <p className="mt-9 flex items-start gap-2.5 text-caption text-muted md:px-4">
        <LockIcon className="size-4" />
        Only you and your care team can see your reports. Download or share them from inside each
        report.
      </p>
    </>
  );
}

/** RP·01 `/reports`: every published report and the latest assessment, by month. */
export function ReportsScreen() {
  const account = useRequireAccount(REPORTS_HREF);
  const isMember = Boolean(account.data);
  const reports = useReports(isMember);
  const latest = useLatestAssessment(isMember);
  const now = useNow();
  const failed = [account, reports, latest].find((query) => query.isLoadingError);
  const count = reports.data?.length ?? 0;

  function renderBody() {
    if (failed) {
      return (
        <div className="mt-6">
          <ReportError title="We couldn't load your reports" query={failed} />
        </div>
      );
    }
    if (!reports.data || latest.data === undefined || !now) return <ListSkeleton />;
    const items = reportItems(reports.data, latest.data, now);
    return items.length === 0 ? <EmptyList /> : <ReportList items={items} now={now} />;
  }

  return (
    <main className="flex-1 px-6 pt-8 pb-10 md:px-8 lg:pt-11">
      <div className="mx-auto w-full max-w-240">
        <h1 className="text-h2 text-heading md:text-h1">Reports</h1>
        <p className="mt-2 text-body-md text-muted">
          Every consultation report is reviewed and approved by Dr. Dieter.
          {count > 0 && ` You have ${count === 1 ? '1 report' : `${count} reports`}.`}
        </p>
        {renderBody()}
      </div>
    </main>
  );
}
