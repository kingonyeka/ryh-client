import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

// Design system "Alerts & transient feedback". Only errors interrupt; the rest wait politely.
const TONE_STYLES = {
  info: { role: 'status', box: 'bg-info-subtle', title: 'text-info-strong' },
  success: { role: 'status', box: 'bg-success-subtle', title: 'text-success-strong' },
  warning: { role: 'status', box: 'bg-warning-subtle', title: 'text-warning-strong' },
  error: { role: 'alert', box: 'bg-error-subtle', title: 'text-error-strong' },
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
      {children && <div className="mt-2 text-body-sm text-muted">{children}</div>}
    </div>
  );
}
