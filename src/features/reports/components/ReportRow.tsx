import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { ChartSquareIcon, DocumentIcon } from '@/components/ui/icons';
import { formatDay } from '@/lib/dates';
import { cn } from '@/lib/utils';

import { documentHref } from '../links';
import type { ReportItem } from '../report-list';

/** RP·01: one report, with its document view and its page. */
export function ReportRow({ item }: { item: ReportItem }) {
  const { kind, title, detail, date, chips, isNew, href } = item;
  const Icon = kind === 'assessment' ? ChartSquareIcon : DocumentIcon;
  const which = ` ${title}, ${formatDay(date)}`;

  return (
    <li className="flex flex-col gap-4 p-5 md:flex-row md:items-center">
      <div className="flex min-w-0 flex-1 items-center gap-4">
        <span
          aria-hidden="true"
          className={cn(
            'hidden size-11 shrink-0 items-center justify-center rounded-md md:flex',
            isNew ? 'bg-orange-50 text-orange-700' : 'bg-surface text-heading',
          )}
        >
          <Icon />
        </span>
        <div className="min-w-0">
          <h3 className="flex flex-wrap items-center gap-2 text-subheading font-semibold text-heading">
            {title}
            {isNew && (
              <Badge tone="accent" className="py-1">
                New
              </Badge>
            )}
          </h3>
          <p className="mt-1 text-caption text-muted">{detail}</p>
          <p className="mt-2 flex flex-wrap gap-1.5">
            {chips.map(({ label, tone }) => (
              <Badge key={label} tone={tone}>
                {label}
              </Badge>
            ))}
          </p>
        </div>
      </div>
      <div className="flex shrink-0 gap-2">
        <ButtonLink href={documentHref(href)} variant="tertiary" size="sm" className="text-label">
          PDF<span className="sr-only">{which}</span>
        </ButtonLink>
        <ButtonLink
          href={href}
          variant={isNew ? 'primary' : 'secondary'}
          size="sm"
          className="flex-1 text-label md:flex-none"
        >
          Open report<span className="sr-only">{which}</span>
        </ButtonLink>
      </div>
    </li>
  );
}
