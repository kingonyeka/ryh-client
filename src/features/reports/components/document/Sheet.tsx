import Image from 'next/image';
import type { ReactNode, Ref } from 'react';

import { cn } from '@/lib/utils';

type SheetProps = {
  ref?: Ref<HTMLElement>;
  /** "Full health report" */
  kind: string;
  page: number;
  count: number;
  /** "RYH-A-1BEE56", on the first page. */
  reference?: string | null;
  children: ReactNode;
};

/** RP·03 one page of the document: the orange edge, the logo and what it is. */
export function Sheet({ ref, kind, page, count, reference, children }: SheetProps) {
  const corner = page === 1 && reference ? `Ref ${reference}` : `Page ${page} of ${count}`;

  return (
    <section
      ref={ref}
      aria-label={`Page ${page}`}
      className="scroll-mt-40 overflow-hidden rounded-lg bg-background shadow-raised lg:scroll-mt-24 print:rounded-none print:shadow-none print:not-last:break-after-page"
    >
      <div aria-hidden="true" className="h-2 bg-linear-to-r from-primary to-orange-100" />
      <div className="p-5 md:px-14 md:pt-10 md:pb-12 print:px-0">
        <div className="flex items-start justify-between gap-4">
          <Image
            src="/brand/reclaim-logo-dark.png"
            alt="Reclaim Your Health"
            width={574}
            height={144}
            className="h-9 w-auto md:h-10"
          />
          <div className="text-right">
            <p className="text-caption font-bold text-orange-700">{kind}</p>
            <p className="text-caption text-muted">{corner}</p>
          </div>
        </div>
        <div className="mt-6 flex flex-col gap-6">{children}</div>
      </div>
    </section>
  );
}

/** "① Your result" over a part of the document. */
export function SheetSection({
  number,
  title,
  children,
}: {
  number: number;
  title: string;
  children: ReactNode;
}) {
  return (
    <section aria-label={title} className="break-inside-avoid">
      <h2 className="flex items-center gap-3 text-subheading text-heading">
        <span
          aria-hidden="true"
          className="flex size-7 shrink-0 items-center justify-center rounded-full bg-orange-100 text-caption font-bold text-orange-700"
        >
          {number}
        </span>
        {title}
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

type SheetTitleProps = { title: string; intro: string; meta: { label: string; value: string }[] };

/** The document's title, and who and what it's about. */
export function SheetTitle({ title, intro, meta }: SheetTitleProps) {
  return (
    <div>
      <h1 className="text-h2 text-foreground md:text-tagline">{title}</h1>
      <p className="mt-1 text-body-md text-muted">{intro}</p>
      <dl className="mt-5 grid grid-cols-2 gap-4 border-y border-border py-5 md:grid-cols-4 print:grid-cols-4">
        {meta.map(({ label, value }) => (
          <div key={label} className="min-w-0">
            <dt className="text-eyebrow text-muted">{label}</dt>
            <dd className="text-label text-heading">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

type SheetTableProps = {
  rows: { label: string; value: ReactNode; note?: string }[];
  className?: string;
};

/** Bordered rows: a label, its value and sometimes a note. */
export function SheetTable({ rows, className }: SheetTableProps) {
  return (
    <dl className={cn('divide-y divide-border rounded-lg border border-border', className)}>
      {rows.map(({ label, value, note }) => (
        <div
          key={label}
          className="grid gap-x-4 gap-y-0.5 px-4 py-3 md:grid-cols-[11.25rem_minmax(0,1fr)_auto] md:px-5 print:grid-cols-[11.25rem_minmax(0,1fr)_auto]"
        >
          <dt className="text-body-compact text-muted">{label}</dt>
          <dd className="text-body-compact font-semibold text-heading">{value}</dd>
          {note && <dd className="text-caption text-muted">{note}</dd>}
        </div>
      ))}
    </dl>
  );
}
