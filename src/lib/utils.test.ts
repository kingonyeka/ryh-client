import { cn } from './utils';

describe('cn', () => {
  it('keeps the last of two conflicting Tailwind classes', () => {
    expect(cn('p-2', 'p-4')).toBe('p-4');
  });

  it('keeps a design font size alongside a text colour', () => {
    expect(cn('text-body', 'text-foreground')).toBe('text-body text-foreground');
  });

  it('keeps the last of two design font sizes', () => {
    expect(cn('text-h1 text-primary-500', 'text-body-sm')).toBe('text-primary-500 text-body-sm');
  });

  it('drops falsy values', () => {
    expect(cn('a', false, undefined, 'c')).toBe('a c');
  });
});
