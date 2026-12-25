import {
  CalendarIcon,
  ChevronDownIcon,
  CloseIcon,
  SendIcon,
  StarIcon,
  UsersIcon,
  VideoIcon,
} from '@/components/ui/icons';

import { CHAT_COPY, POPULAR_QUESTIONS, SHORTCUTS, type ShortcutIcon } from '../content';
import { ChatAvatar } from './ChatAvatar';
import { ChatChip } from './ChatChips';

const SHORTCUT_ICONS: Record<ShortcutIcon, typeof StarIcon> = {
  star: StarIcon,
  calendar: CalendarIcon,
  video: VideoIcon,
  team: UsersIcon,
};

const CARD = 'rounded-lg border border-border bg-background p-4';
const CARD_TITLE = 'text-caption text-muted';
const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

type ChatHomeProps = {
  isSending: boolean;
  /** The page's own questions (a blog post's), in place of the popular ones. */
  pageQuestions?: readonly string[] | null;
  onAsk: () => void;
  onSend: (text: string) => void;
  onClose: () => void;
};

/** CW·02: a welcome, the popular questions and shortcuts. Every one starts the conversation. */
export function ChatHome({ isSending, pageQuestions, onAsk, onSend, onClose }: ChatHomeProps) {
  const questions = pageQuestions ?? POPULAR_QUESTIONS;

  return (
    <>
      <header className="shrink-0 bg-brand-deep p-6">
        <div className="flex items-start justify-between">
          <ChatAvatar size="lg" />
          <button
            type="button"
            onClick={onClose}
            aria-label={CHAT_COPY.launcherClose}
            className={`flex size-8 press items-center justify-center rounded-md text-on-brand hover:bg-navy-800 ${FOCUS}`}
          >
            <CloseIcon />
          </button>
        </div>
        <h2 className="mt-5 text-h2 text-on-brand">
          {CHAT_COPY.homeTitle} <span aria-hidden="true">👋</span>
        </h2>
        <p className="mt-3 text-body-md text-on-brand-muted">{CHAT_COPY.homeIntro}</p>
      </header>

      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
        <button
          type="button"
          onClick={onAsk}
          className={`flex press items-center justify-between gap-4 text-left hover:bg-action-hover ${CARD} ${FOCUS}`}
        >
          <span>
            <span className="block text-body-compact font-semibold text-foreground">
              {CHAT_COPY.askTitle}
            </span>
            <span className="block text-caption text-subtle">{CHAT_COPY.askNote}</span>
          </span>
          <span
            aria-hidden="true"
            className="flex size-9 shrink-0 items-center justify-center rounded-md bg-primary text-on-primary"
          >
            <SendIcon />
          </span>
        </button>

        <section aria-labelledby="chelsea-popular" className={CARD}>
          <h3 id="chelsea-popular" className={CARD_TITLE}>
            {pageQuestions ? CHAT_COPY.pageQuestionsTitle : CHAT_COPY.popularTitle}
          </h3>
          <ul className="mt-1">
            {questions.map((question) => (
              <li key={question}>
                <button
                  type="button"
                  disabled={isSending}
                  onClick={() => onSend(question)}
                  className={`flex w-full items-center justify-between gap-3 rounded-md py-2 text-left text-body-compact text-foreground hover:text-action-text ${FOCUS}`}
                >
                  {question}
                  <ChevronDownIcon className="-rotate-90 text-muted" />
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="chelsea-shortcuts" className={CARD}>
          <h3 id="chelsea-shortcuts" className={CARD_TITLE}>
            {CHAT_COPY.shortcutsTitle}
          </h3>
          <ul className="mt-3 flex flex-wrap gap-2">
            {SHORTCUTS.map(({ label, icon }) => {
              const Icon = SHORTCUT_ICONS[icon];
              return (
                <li key={label}>
                  <ChatChip
                    label={label}
                    tone="shortcut"
                    icon={<Icon className="size-4" />}
                    isDisabled={isSending}
                    onSelect={onSend}
                  />
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </>
  );
}
