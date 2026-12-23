'use client';

import { ArrowLeftIcon, CloseIcon, MoreSquareIcon } from '@/components/ui/icons';
import { useMenu } from '@/hooks/useMenu';
import { cn } from '@/lib/utils';

import { CHAT_COPY, CHELSEA_NAME, TEAM_NAME } from '../content';
import { ChatAvatar } from './ChatAvatar';

const ICON_BUTTON =
  'flex size-8 shrink-0 press items-center justify-center rounded-md text-on-brand hover:bg-navy-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';
const MENU_ITEM =
  'block w-full px-4 py-2 text-left text-body-compact text-foreground hover:bg-action-hover focus-visible:bg-action-hover focus-visible:outline-none';

type ChatHeaderProps = {
  isHandedOff: boolean;
  onBack: () => void;
  onNewChat: () => void;
  onClose: () => void;
};

/** CW·03 / CW·07: who is answering, back to Home, and the chat's menu. */
export function ChatHeader({ isHandedOff, onBack, onNewChat, onClose }: ChatHeaderProps) {
  const { isOpen, close, buttonRef, menuRef, buttonProps, menuProps } = useMenu();

  function choose(action: () => void) {
    close();
    action();
  }

  return (
    <header className="relative flex h-16 shrink-0 items-center gap-3 bg-brand-deep px-4">
      <button type="button" onClick={onBack} aria-label={CHAT_COPY.back} className={ICON_BUTTON}>
        <ArrowLeftIcon />
      </button>
      <ChatAvatar size="md" />
      <div className="min-w-0 flex-1">
        <h2 className="truncate text-body font-semibold text-on-brand">
          {isHandedOff ? TEAM_NAME : CHELSEA_NAME}
        </h2>
        <p className="flex items-center gap-2 text-caption text-on-brand-muted">
          <span
            aria-hidden="true"
            className={cn(
              'size-2 shrink-0 rounded-full',
              isHandedOff ? 'bg-warning-800' : 'bg-success-800',
            )}
          />
          <span className="truncate">
            {isHandedOff ? CHAT_COPY.teamStatus : CHAT_COPY.chelseaStatus}
          </span>
        </p>
      </div>
      <button ref={buttonRef} {...buttonProps} aria-label={CHAT_COPY.menu} className={ICON_BUTTON}>
        <MoreSquareIcon className="size-6" />
      </button>
      {/* Full screen on phones covers the launcher, so the header closes the chat there. */}
      <button
        type="button"
        onClick={onClose}
        aria-label={CHAT_COPY.launcherClose}
        className={cn(ICON_BUTTON, 'md:hidden')}
      >
        <CloseIcon />
      </button>
      {isOpen && (
        <div
          ref={menuRef}
          {...menuProps}
          className="absolute top-14 right-4 z-10 min-w-44 rounded-md border border-border bg-background py-1 shadow-overlay"
        >
          <button
            type="button"
            role="menuitem"
            tabIndex={-1}
            onClick={() => choose(onNewChat)}
            className={MENU_ITEM}
          >
            {CHAT_COPY.newChat}
          </button>
          <button
            type="button"
            role="menuitem"
            tabIndex={-1}
            onClick={() => choose(onClose)}
            className={MENU_ITEM}
          >
            {CHAT_COPY.close}
          </button>
        </div>
      )}
    </header>
  );
}
