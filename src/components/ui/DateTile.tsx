import { cn } from '@/lib/utils';

const LOCALE = 'en-GB';

type DateTileProps = {
  /** ISO 8601, shown in the browser's time zone. */
  date: string;
  /** "dark" for navy cards. */
  tone?: 'light' | 'dark';
  className?: string;
};

/** "JAN / 14": a date as a small tile. Decorative: the full date is written next to it. */
export function DateTile({ date, tone = 'light', className }: DateTileProps) {
  const value = new Date(date);
  const isDark = tone === 'dark';

  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex h-15 w-14 shrink-0 flex-col items-center justify-center rounded-lg',
        isDark ? 'bg-navy-800 text-on-brand' : 'bg-surface text-heading',
        className,
      )}
    >
      <span
        className={cn(
          'text-caption font-semibold uppercase',
          isDark ? 'text-orange-500' : 'text-orange-700',
        )}
      >
        {/* "Sept" is the one month en-GB doesn't cut to three letters. */}
        {new Intl.DateTimeFormat(LOCALE, { month: 'short' }).format(value).slice(0, 3)}
      </span>
      <span className="text-h1-mobile">
        {new Intl.DateTimeFormat(LOCALE, { day: 'numeric' }).format(value)}
      </span>
    </span>
  );
}
