type SectionHeaderProps = {
  /** Small orange line above the heading (shown in capitals). */
  eyebrow: string;
  title: string;
  intro?: string;
  /** For the section's `aria-labelledby`. */
  titleId?: string;
  className?: string;
};

/** Eyebrow, h2 and optional intro: the opening of most marketing sections. */
export function SectionHeader({ eyebrow, title, intro, titleId, className }: SectionHeaderProps) {
  return (
    <div className={className}>
      <p className="text-overline text-primary uppercase">{eyebrow}</p>
      <h2 id={titleId} className="mt-4 text-h1 text-foreground md:text-display">
        {title}
      </h2>
      {intro && <p className="mt-3 max-w-204 text-body-md text-muted">{intro}</p>}
    </div>
  );
}
