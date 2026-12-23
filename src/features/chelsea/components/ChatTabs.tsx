import { HomeIcon, MessageIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

import type { ChatView } from '../chat-state';
import { CHAT_COPY } from '../content';

const TABS = [
  { view: 'home', label: CHAT_COPY.homeTab, Icon: HomeIcon },
  { view: 'chat', label: CHAT_COPY.messagesTab, Icon: MessageIcon },
] as const;

type ChatTabsProps = { view: ChatView; onView: (view: ChatView) => void };

/** CW·02 foot: Home and Messages (the conversation). */
export function ChatTabs({ view, onView }: ChatTabsProps) {
  return (
    <nav
      aria-label="Chat"
      className="grid shrink-0 grid-cols-2 border-t border-border bg-background"
    >
      {TABS.map(({ view: tab, label, Icon }) => {
        const isCurrent = tab === view;
        return (
          <button
            key={tab}
            type="button"
            onClick={() => onView(tab)}
            aria-current={isCurrent ? 'page' : undefined}
            className={cn(
              'flex h-15 press flex-col items-center justify-center gap-1 text-eyebrow font-medium focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus',
              isCurrent ? 'text-primary' : 'text-muted hover:text-foreground',
            )}
          >
            <Icon />
            {label}
          </button>
        );
      })}
    </nav>
  );
}
