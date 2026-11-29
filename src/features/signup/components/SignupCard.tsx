import { Fragment, type ReactNode } from 'react';

type SignupCardProps = {
  /** Eyebrow parts, joined with a middle dot, e.g. ['Step 1 of 3', 'Your details']. */
  eyebrow: readonly string[];
  title: string;
  description?: ReactNode;
  children?: ReactNode;
};

export function SignupCard({ eyebrow, title, description, children }: SignupCardProps) {
  return (
    <>
      <p className="text-caption font-bold text-slate-600 uppercase">
        {eyebrow.map((part, index) => (
          <Fragment key={part}>
            {index > 0 && <span aria-hidden="true"> · </span>}
            {part}
          </Fragment>
        ))}
      </p>
      <section className="mt-6 rounded-lg border border-slate-200 bg-background px-5 py-6 lg:mt-5 lg:p-12">
        <h1 className="text-h1-mobile font-bold text-ink-600 lg:text-h1">{title}</h1>
        {description && <div className="mt-4 text-base text-slate-600">{description}</div>}
        {children}
      </section>
    </>
  );
}
