import type { ReactNode } from 'react';

import { CloseIcon } from '@/components/ui/icons';

type CallPanelProps = {
  /** "Questions": the panel's name, and what its X closes. */
  label: string;
  title: string;
  subtitle: string;
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
};

/**
 * A white panel beside the call (over it on small screens). Closing it only hides it, so
 * anything half-written is still there when it opens again.
 */
export function CallPanel({ label, title, subtitle, isOpen, onClose, children }: CallPanelProps) {
  return (
    <aside
      aria-label={label}
      hidden={!isOpen}
      className="absolute inset-x-0 top-16 bottom-0 z-20 flex flex-col overflow-y-auto rounded-t-3xl bg-background text-foreground lg:static lg:w-86 lg:shrink-0 lg:rounded-lg"
    >
      <div className="flex items-start justify-between gap-4 border-b border-border p-5">
        <div>
          <h2 className="text-h3 text-heading">{title}</h2>
          <p className="mt-1 text-body-sm text-muted">{subtitle}</p>
        </div>
        <button
          type="button"
          aria-label={`Close ${label.toLowerCase()}`}
          onClick={onClose}
          className="flex size-9 shrink-0 press items-center justify-center rounded-md border border-border-field text-heading hover:bg-action-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          <CloseIcon className="size-4" />
        </button>
      </div>
      <div className="flex flex-col gap-6 p-5">{children}</div>
    </aside>
  );
}
