import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

const TONE_STYLES = {
  error: { role: 'alert', box: 'bg-error-50', title: 'text-error-800' },
  success: { role: 'status', box: 'bg-success-25', title: 'text-success-800' },
} as const;

export type AlertTone = keyof typeof TONE_STYLES;

export type AlertProps = {
  tone: AlertTone;
  title: string;
  children?: ReactNode;
  className?: string;
};

/** Inline message box. Errors are announced immediately; success politely. */
export function Alert({ tone, title, children, className }: AlertProps) {
  const styles = TONE_STYLES[tone];

  return (
    <div role={styles.role} className={cn('rounded-md px-4 py-3', styles.box, className)}>
      <p className={cn('text-label font-bold', styles.title)}>{title}</p>
      {children && <div className="mt-1 text-body-sm text-slate-600">{children}</div>}
    </div>
  );
}
