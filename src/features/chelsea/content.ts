// Copy for the "Ask Chelsea" widget (references/ai chelsea chat, CW·01–10).

export const CHELSEA_NAME = 'Chelsea';
export const TEAM_NAME = 'Reclaim team';

/** What a `talk_to_team` button sends (references/api-reference.md → Website chat). */
export const TALK_TO_TEAM_TEXT = 'Can I talk to someone?';
export const TALK_TO_TEAM_LABEL = 'Talk to the team';

export const CHAT_COPY = {
  launcherOpen: 'Chat with Chelsea',
  launcherClose: 'Close the chat',
  panelLabel: 'Chat with Chelsea',
  homeTitle: 'Hi there',
  homeIntro: 'Ask Chelsea about cravings, blood sugar or how to get started.',
  askTitle: 'Ask Chelsea a question',
  askNote: 'Usually replies in a few seconds',
  popularTitle: 'Popular questions',
  /** Over a blog post's own questions (opened from its "Ask Chelsea" box). */
  pageQuestionsTitle: 'About this post',
  shortcutsTitle: 'Shortcuts',
  homeTab: 'Home',
  messagesTab: 'Messages',
  chelseaStatus: "Reclaim's AI coach · replies right away",
  teamStatus: 'Usually replies within a few hours',
  composerChelsea: 'Ask Chelsea a question…',
  composerTeam: 'Write to the team…',
  footnote: "Answers from Reclaim's AI coach · You can talk to the team any time",
  handedOff: 'Passed to the Reclaim team',
  typing: 'Chelsea is typing',
  menu: 'Chat options',
  newChat: 'Start a new chat',
  close: 'Close',
  back: 'Back to the chat home',
  send: 'Send',
  emailQuestion: 'Where should the team reply if you leave this page?',
  emailSave: 'Save my email',
  emailInvalid: 'Enter an email like name@example.com',
  linkEyebrow: 'Information page',
  linkOpen: 'Open the page',
  notSent: "Couldn't send.",
  tryAgain: 'Try again',
  rateLimited: "You're sending messages quickly. Please wait a minute and try again.",
  teaserFrom: 'Chelsea · Reclaim',
  teaserGreeting: "Hi, I'm Chelsea 👋 Questions about blood sugar? Ask me.",
  teaserClose: 'Hide this message',
  teaserOpen: 'Open the chat',
} as const;

/** CW·02's popular questions: tapping one asks it. */
export const POPULAR_QUESTIONS = [
  'What is the Feel Great protocol?',
  'How much is it?',
  'Is it safe if I have diabetes?',
] as const;

export type ShortcutIcon = 'star' | 'calendar' | 'video' | 'team';

/** CW·02's shortcuts: each sends its label, which Chelsea's keyword triggers answer. */
export const SHORTCUTS: readonly { label: string; icon: ShortcutIcon }[] = [
  { label: 'Option B', icon: 'star' },
  { label: 'Book an appointment', icon: 'calendar' },
  { label: 'Join the Zoom call', icon: 'video' },
  { label: TALK_TO_TEAM_LABEL, icon: 'team' },
];

export type Audience = 'visitor' | 'member';

/** The quick replies under the conversation (CW·04, CW·10). */
export const SUGGESTIONS: Record<Audience, readonly string[]> = {
  visitor: ['How much is it?', 'Do I have to fast?', TALK_TO_TEAM_LABEL],
  member: ['When is my next consultation?', "What's my lesson this week?", TALK_TO_TEAM_LABEL],
};

/** "Rae · Reclaim team" for a team member, so the visitor knows a person is answering. */
export function teamLabel(name: string | null) {
  const first = name && name !== TEAM_NAME ? name.trim().split(/\s+/)[0] : null;
  return first ? `${first} · ${TEAM_NAME}` : TEAM_NAME;
}

/** The program week line in a member's greeting, when they're in the program. */
export type ProgramWeek = { week: number; title: string };

/**
 * The first bubble (CW·03, CW·10). The API only greets after the first message, so the app
 * opens the chat itself.
 */
export function greetingText(firstName: string | null | undefined, program?: ProgramWeek | null) {
  if (!firstName) return "Hi, I'm Chelsea 👋 What brings you here today?";
  const week = program ? ` You're on week ${program.week} of the ${program.title}.` : '';
  return `Hi ${firstName} 👋${week} How can I help?`;
}
