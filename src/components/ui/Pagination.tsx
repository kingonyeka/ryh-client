import { cn } from '@/lib/utils';

type PaginationProps = {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  /** Names the navigation landmark, e.g. "Product pages". */
  label: string;
  className?: string;
};

/** Numbered page buttons. Renders nothing while everything fits on one page. */
export function Pagination({ page, pageCount, onPageChange, label, className }: PaginationProps) {
  if (pageCount <= 1) return null;
  const pages = Array.from({ length: pageCount }, (_, index) => index + 1);

  return (
    <nav aria-label={label} className={className}>
      <ul className="flex flex-wrap items-center justify-center gap-2">
        {pages.map((number) => {
          const isCurrent = number === page;
          return (
            <li key={number}>
              <button
                type="button"
                aria-current={isCurrent ? 'page' : undefined}
                aria-label={`Page ${number}`}
                onClick={() => onPageChange(number)}
                className={cn(
                  'flex size-11 press items-center justify-center rounded-md text-body-sm font-semibold',
                  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
                  isCurrent
                    ? 'bg-navy-900 text-on-brand'
                    : 'text-action-text hover:bg-action-hover active:bg-action-pressed',
                )}
              >
                {number}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
