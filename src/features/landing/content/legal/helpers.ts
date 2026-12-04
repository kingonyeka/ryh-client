import type { LegalBlock, LegalInline } from '../../types';

// Short builders so the legal texts read like documents, not data.
export const p = (...content: LegalInline[]): LegalBlock => ({ type: 'paragraph', content });

export const list = (...items: (string | readonly LegalInline[])[]): LegalBlock => ({
  type: 'list',
  items: items.map((item) => (typeof item === 'string' ? [item] : item)),
});

export const callout = (...content: LegalInline[]): LegalBlock => ({ type: 'callout', content });

export const link = (text: string, href: string): LegalInline => ({ text, href });
