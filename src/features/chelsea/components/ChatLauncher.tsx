import type { Ref } from 'react';

import { ChevronDownIcon, MessageIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

import { CHAT_COPY } from '../content';

/** "Chat with Chelsea (1 new message)": the badge's number, said in words. */
function label(isOpen: boolean, unread: number) {
  if (isOpen) return CHAT_COPY.launcherClose;
  if (unread === 0) return CHAT_COPY.launcherOpen;
  return `${CHAT_COPY.launcherOpen} (${unread} new ${unread === 1 ? 'message' : 'messages'})`;
}

type ChatLauncherProps = {
  ref?: Ref<HTMLButtonElement>;
  isOpen: boolean;
  unread: number;
  panelId: string;
  onToggle: () => void;
  className?: string;
};

/** CW·01 / CW·08: the round chat button, a down arrow while open, with new replies counted. */
export function ChatLauncher({
  ref,
  isOpen,
  unread,
  panelId,
  onToggle,
  className,
}: ChatLauncherProps) {
  return (
    <button
      ref={ref}
      type="button"
      onClick={onToggle}
      aria-expanded={isOpen}
      aria-controls={isOpen ? panelId : undefined}
      className={cn(
        'fixed z-40 flex size-16 press items-center justify-center rounded-full bg-primary text-on-primary shadow-raised hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus active:bg-primary-pressed',
        className,
      )}
    >
      {isOpen ? <ChevronDownIcon className="size-7" /> : <MessageIcon className="size-7" />}
      <span className="sr-only">{label(isOpen, unread)}</span>
      {!isOpen && unread > 0 && (
        <span
          aria-hidden="true"
          className="absolute -top-1 -right-1 flex h-6 min-w-6 items-center justify-center rounded-full bg-brand-deep px-1 text-caption font-bold text-on-brand ring-2 ring-background"
        >
          {unread}
        </span>
      )}
    </button>
  );
}
