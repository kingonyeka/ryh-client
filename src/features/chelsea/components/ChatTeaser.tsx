import { CloseSquareIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

import { CHAT_COPY, teamLabel } from '../content';
import { ChatAvatar } from './ChatAvatar';

type ChatTeaserProps = {
  /** "Chelsea · Reclaim" or "Rae · Reclaim team". */
  from: string;
  /** Whose initial the avatar shows. */
  avatarName: string;
  text: string;
  onOpen: () => void;
  onHide: () => void;
  className?: string;
};

/** CW·01 / CW·08: a message beside the closed chat button. Tapping it opens the chat. */
export function ChatTeaser({ from, avatarName, text, onOpen, onHide, className }: ChatTeaserProps) {
  return (
    <div
      className={cn(
        'fixed z-40 rounded-lg bg-background shadow-raised motion-safe:animate-swap',
        className,
      )}
    >
      <button
        type="button"
        onClick={onOpen}
        className="flex w-full press items-start gap-3 rounded-lg p-4 pr-10 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
      >
        <ChatAvatar name={avatarName} size="md" tone="soft" />
        <span className="min-w-0">
          <span className="block text-caption text-muted">{from}</span>
          <span className="line-clamp-2 text-body-compact text-foreground">{text}</span>
          <span className="sr-only"> ({CHAT_COPY.teaserOpen})</span>
        </span>
      </button>
      <button
        type="button"
        onClick={onHide}
        aria-label={CHAT_COPY.teaserClose}
        className="absolute top-3 right-3 flex size-6 press items-center justify-center rounded-md text-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
      >
        <CloseSquareIcon />
      </button>
    </div>
  );
}

/** "Rae · Reclaim team" for the team, "Chelsea · Reclaim" for Chelsea. */
export const teaserFrom = (from: 'chelsea' | 'team', name: string | null) =>
  from === 'chelsea' ? CHAT_COPY.teaserFrom : teamLabel(name);
