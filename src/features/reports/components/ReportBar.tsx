'use client';

import type { ReactNode } from 'react';

import { Button } from '@/components/ui/Button';
import { DownloadIcon, SendIcon, ShieldIcon } from '@/components/ui/icons';
import { BackLink } from '@/components/ui/BackLink';
import { useBackTarget } from '@/hooks/usePageHistory';

import type { ReportFile } from '../hooks/useReportFile';
import { REPORTS_HREF } from '../links';

/** Back to where they came from (a visit, Home), else "My reports". */
export function BackToReports() {
  const back = useBackTarget({ href: REPORTS_HREF, label: 'My reports' });
  return <BackLink {...back} />;
}

/** Whether Dr. Dieter has been through it. */
export function ReviewChip({ isReviewed }: { isReviewed: boolean }) {
  return isReviewed ? (
    <span className="inline-flex h-6 items-center gap-1 rounded-md bg-success-subtle px-2 text-caption font-semibold text-success-strong">
      <ShieldIcon className="size-4" />
      Approved
    </span>
  ) : (
    <span className="inline-flex h-6 items-center rounded-md bg-slate-100 px-2 text-caption font-semibold text-muted">
      Assessment only
    </span>
  );
}

type FileButtonsProps = { file: ReportFile; hasIcons?: boolean };

export function FileButtons({ file: { share, download }, hasIcons = false }: FileButtonsProps) {
  return (
    <>
      <Button
        variant="secondary"
        size="sm"
        className="gap-2 text-label"
        leadingIcon={hasIcons && <SendIcon className="size-4" />}
        isLoading={share.isPending}
        loadingLabel="Getting your report…"
        onClick={() => share.mutate()}
      >
        Share
      </Button>
      <Button
        size="sm"
        className="gap-2 text-label"
        leadingIcon={hasIcons && <DownloadIcon className="size-4" />}
        isLoading={download.isPending}
        loadingLabel="Downloading your report…"
        onClick={() => download.mutate()}
      >
        Download PDF
      </Button>
    </>
  );
}

type ReportBarProps = {
  title: string;
  /** "22 Nov 2026" */
  date: string;
  isReviewed: boolean;
  file: ReportFile;
  /** Extra controls in the middle (the document view's page and zoom). */
  children?: ReactNode;
  hasIcons?: boolean;
};

/** RP·02–05 top row: back to the list, what this is, and sharing or saving it. */
export function ReportBar({ title, date, isReviewed, file, children, hasIcons }: ReportBarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <BackToReports />
        <span aria-hidden="true" className="hidden h-8 w-px bg-border md:block" />
        <div className="min-w-0">
          <p className="text-body-md font-semibold text-heading">{title}</p>
          <p className="text-caption text-muted">{date}</p>
        </div>
        <ReviewChip isReviewed={isReviewed} />
      </div>
      {children}
      <div className="flex flex-wrap items-center gap-3">
        <FileButtons file={file} hasIcons={hasIcons} />
      </div>
    </div>
  );
}
