import type { ReactNode } from 'react';

type PreviewSectionProps = {
  id: string;
  title: string;
  description?: string;
  children: ReactNode;
};

export function PreviewSection({ id, title, description, children }: PreviewSectionProps) {
  const titleId = `${id}-title`;

  return (
    <section
      id={id}
      aria-labelledby={titleId}
      className="flex scroll-mt-8 flex-col gap-8 border-t border-border pt-12"
    >
      <div>
        <h2 id={titleId} className="text-h3 font-bold text-heading md:text-h2">
          {title}
        </h2>
        {description && <p className="mt-2 max-w-180 text-body text-muted">{description}</p>}
      </div>
      {children}
    </section>
  );
}
