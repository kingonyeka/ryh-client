import { cn } from '@/lib/utils';

const TONE_CLASSES = {
  light: { title: 'text-foreground', intro: 'text-muted' },
  dark: { title: 'text-on-brand', intro: 'text-on-brand-muted' },
} as const;

type SectionHeaderProps = {
  /** Small orange line above the heading (shown in capitals). */
  eyebrow: string;
  title: string;
  intro?: string;
  /** For the section's `aria-labelledby`. */
  titleId?: string;
  /** `dark` on navy sections. */
  tone?: keyof typeof TONE_CLASSES;
  /** Extra classes for the h2 (the coaching page draws its headings in navy-900). */
  titleClassName?: string;
  /** Overrides the intro's width (default 816px). */
  introClassName?: string;
  className?: string;
};

/** Eyebrow, h2 and optional intro: the opening of most marketing sections. */
export function SectionHeader({
  eyebrow,
  title,
  intro,
  titleId,
  tone = 'light',
  titleClassName,
  introClassName,
  className,
}: SectionHeaderProps) {
  const colours = TONE_CLASSES[tone];

  return (
    <div className={className}>
      <p className="text-overline text-primary uppercase">{eyebrow}</p>
      <h2
        id={titleId}
        className={cn('mt-4 text-h1 md:text-display', colours.title, titleClassName)}
      >
        {title}
      </h2>
      {intro && (
        <p className={cn('mt-3 max-w-204 text-body-md', colours.intro, introClassName)}>{intro}</p>
      )}
    </div>
  );
}
