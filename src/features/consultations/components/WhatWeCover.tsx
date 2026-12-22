type WhatWeCoverProps = { agenda: readonly string[]; note: string | null };

/** C·A4 "What we'll cover": Dr. Dieter's agenda for the call, with his note. */
export function WhatWeCover({ agenda, note }: WhatWeCoverProps) {
  return (
    <section
      aria-labelledby="what-we-cover-title"
      className="rounded-lg border border-border bg-background p-5 md:p-6"
    >
      <h2 id="what-we-cover-title" className="text-subheading font-semibold text-heading">
        What we&apos;ll cover
      </h2>
      {note && <p className="mt-1 text-caption text-muted">{note}</p>}
      <ol className="mt-5 flex flex-col gap-4">
        {agenda.map((item, index) => (
          <li key={item} className="flex items-center gap-4">
            <span
              aria-hidden="true"
              className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-deep text-caption font-bold text-on-brand"
            >
              {index + 1}
            </span>
            <span className="text-body font-semibold text-heading">{item}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
