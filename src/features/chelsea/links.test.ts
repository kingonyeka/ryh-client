import { env } from '@/env';

import { chatLink, domainOf, splitLinks } from './links';

describe('chatLink', () => {
  it('keeps links to this site in the app', () => {
    expect(chatLink(`${env.NEXT_PUBLIC_APP_URL}/book?for=fit#slots`)).toEqual({
      kind: 'internal',
      href: '/book?for=fit#slots',
    });
  });

  it('opens other sites as they are, adding https to www links', () => {
    expect(chatLink('https://reclaimyourhealthwithdrdieter.com/feel-great')).toEqual({
      kind: 'external',
      href: 'https://reclaimyourhealthwithdrdieter.com/feel-great',
    });
    expect(chatLink('www.example.com/page')).toEqual({
      kind: 'external',
      href: 'https://www.example.com/page',
    });
  });

  it('refuses anything that isn’t a web link', () => {
    expect(chatLink('javascript:alert(1)')).toBeNull();
    expect(chatLink('not a link')).toBeNull();
  });
});

describe('domainOf', () => {
  it('shows the site without www', () => {
    expect(domainOf('https://www.reclaimyourhealthwithdrdieter.com/feel-great')).toBe(
      'reclaimyourhealthwithdrdieter.com',
    );
    expect(domainOf('not a link')).toBe('not a link');
  });
});

describe('splitLinks', () => {
  it('finds links in a message, leaving a full stop after one out of it', () => {
    expect(splitLinks('Start here: https://example.com/start. Then tell me.')).toEqual([
      { kind: 'text', text: 'Start here: ' },
      { kind: 'link', text: 'https://example.com/start', url: 'https://example.com/start' },
      { kind: 'text', text: '. Then tell me.' },
    ]);
    expect(splitLinks('www.example.com')).toEqual([
      { kind: 'link', text: 'www.example.com', url: 'www.example.com' },
    ]);
    expect(splitLinks('No links here')).toEqual([{ kind: 'text', text: 'No links here' }]);
  });
});
