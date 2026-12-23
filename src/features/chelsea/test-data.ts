import type { ChelseaMessage } from './schemas';

// Messages shaped like the website chat's (references/api-reference.md → Website chat:
// `{ id, from: you|chelsea|team, name, text, buttons: [{ label, action, url }], at }`).

export function makeChelseaMessage(overrides: Partial<ChelseaMessage> = {}): ChelseaMessage {
  return {
    id: 'msg-1',
    from: 'chelsea',
    name: 'Chelsea',
    text: "That sounds really frustrating. You're definitely not alone in that.",
    buttons: [],
    at: '2026-12-23T15:00:01.000Z',
    ...overrides,
  };
}

export function makeTeamMessage(overrides: Partial<ChelseaMessage> = {}): ChelseaMessage {
  return makeChelseaMessage({
    id: 'msg-team',
    from: 'team',
    name: 'Rae Lin',
    text: "Hi, this is Rae from the Reclaim team. I'm checking with Dr. Dieter.",
    at: '2026-12-23T15:05:00.000Z',
    ...overrides,
  });
}

export const FEEL_GREAT_BUTTON = {
  label: 'The Feel Great protocol',
  action: 'feel_great_link',
  url: 'https://reclaimyourhealthwithdrdieter.com/feel-great',
};
