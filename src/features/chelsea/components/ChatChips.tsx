import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

const CHIP_TONES = {
  /** Quick replies under the conversation (CW·03–05). */
  reply: 'border-primary',
  /** Home's shortcuts (CW·02). */
  shortcut: 'border-orange-100',
} as const;

type ChatChipProps = {
  label: string;
  icon?: ReactNode;
  tone?: keyof typeof CHIP_TONES;
  isDisabled?: boolean;
  onSelect: (label: string) => void;
};

/** A tap-to-send chip: sends its label as the visitor's message. */
export function ChatChip({ label, icon, tone = 'reply', isDisabled, onSelect }: ChatChipProps) {
  return (
    <button
      type="button"
      disabled={isDisabled}
      onClick={() => onSelect(label)}
      className={cn(
        'inline-flex h-8 press items-center gap-2 rounded-md border bg-background px-2 text-body-sm font-medium text-orange-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus enabled:hover:bg-accent-subtle',
        CHIP_TONES[tone],
      )}
    >
      {icon}
      {label}
    </button>
  );
}

type ChatChipsProps = {
  labels: readonly string[];
  isDisabled?: boolean;
  onSelect: (label: string) => void;
};

/** The quick replies under the latest message. */
export function ChatChips({ labels, isDisabled, onSelect }: ChatChipsProps) {
  if (labels.length === 0) return null;
  return (
    <ul aria-label="Suggested questions" className="flex flex-wrap gap-2">
      {labels.map((label) => (
        <li key={label}>
          <ChatChip label={label} isDisabled={isDisabled} onSelect={onSelect} />
        </li>
      ))}
    </ul>
  );
}
