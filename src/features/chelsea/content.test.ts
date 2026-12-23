import { greetingText, teamLabel } from './content';

describe('greetingText', () => {
  it('welcomes a visitor', () => {
    expect(greetingText(null)).toBe("Hi, I'm Chelsea 👋 What brings you here today?");
  });

  it('greets a member by name, with their program week while it runs', () => {
    expect(greetingText('Jane')).toBe('Hi Jane 👋 How can I help?');
    expect(greetingText('Jane', { week: 6, title: '12-Week Metabolic Reset' })).toBe(
      "Hi Jane 👋 You're on week 6 of the 12-Week Metabolic Reset. How can I help?",
    );
  });
});

describe('teamLabel', () => {
  it('names the team member by first name', () => {
    expect(teamLabel('Rae Lin')).toBe('Rae · Reclaim team');
    expect(teamLabel('Reclaim team')).toBe('Reclaim team');
    expect(teamLabel(null)).toBe('Reclaim team');
  });
});
