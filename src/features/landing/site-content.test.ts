import type { Practice } from '@/features/platform';

import { CONTACT_DETAILS } from './content/contact';
import { COACHING_FAQ, LANDING_FAQ } from './content/faq';
import { MEMBER_REVIEWS } from './content/home';
import { PRIVACY_POLICY } from './content/legal/privacy';
import {
  contactDetailsFrom,
  faqsFor,
  legalDocFrom,
  reviewsFrom,
  socialLinksFrom,
} from './site-content';

const PRACTICE: Practice = {
  name: 'Reclaim Your Health',
  email: 'hello@example.com',
  phone: '+1 (555) 014-2290',
  website: 'https://example.com',
  address: { city: 'Fort Worth', state: 'Texas' },
  timeZone: 'America/Chicago',
  social: {
    instagram: 'https://instagram.com/reclaim',
    facebook: null,
    tiktok: 'javascript:alert(1)',
    youtube: 'www.youtube.com/reclaim',
  },
  logoUrl: null,
};

describe('faqsFor', () => {
  const categories = [
    {
      name: 'General',
      faqs: [{ id: 'g1', question: 'Is it online?', answer: 'Yes, **all** of it.' }],
    },
    {
      name: '12-Week Program',
      faqs: [{ id: 'p1', question: 'How many places?', answer: '- 12 places\n- 12 weeks' }],
    },
  ];

  it('puts program questions on the program page and the rest on the home page', () => {
    const home = faqsFor('home', categories, LANDING_FAQ);
    const program = faqsFor('program', categories, COACHING_FAQ);

    expect(home).toEqual([
      {
        id: 'g1',
        question: 'Is it online?',
        answer: 'Yes, all of it.',
        blocks: [
          { type: 'paragraph', content: ['Yes, ', { text: 'all', emphasis: 'strong' }, ' of it.'] },
        ],
      },
    ]);
    expect(program[0]?.blocks).toEqual([{ type: 'list', items: [['12 places'], ['12 weeks']] }]);
  });

  it('keeps our questions when the admin app has none for the page, or none at all', () => {
    expect(faqsFor('program', [categories[0] ?? { faqs: [] }], COACHING_FAQ)).toBe(COACHING_FAQ);
    expect(faqsFor('home', [], LANDING_FAQ)).toBe(LANDING_FAQ);
    expect(faqsFor('home', null, LANDING_FAQ)).toBe(LANDING_FAQ);
  });
});

describe('reviewsFrom', () => {
  it("uses the admin app's testimonials, with stars only when rated", () => {
    expect(
      reviewsFrom(
        [
          { id: 't1', name: 'Jane T.', quote: 'It worked.', rating: 5, detail: 'Program member' },
          { id: 't2', name: 'Sam T.', quote: 'Clear plan.', rating: null },
        ],
        MEMBER_REVIEWS,
      ),
    ).toEqual([
      { name: 'Jane T.', quote: 'It worked.', rating: 5 },
      { name: 'Sam T.', quote: 'Clear plan.' },
    ]);
  });

  it('keeps ours when there are none', () => {
    expect(reviewsFrom([], MEMBER_REVIEWS)).toBe(MEMBER_REVIEWS);
    expect(reviewsFrom(null, MEMBER_REVIEWS)).toBe(MEMBER_REVIEWS);
  });
});

describe('contactDetailsFrom', () => {
  it("shows the practice's email, phone and city with working links", () => {
    const details = contactDetailsFrom(PRACTICE);
    const byId = Object.fromEntries(details.map((detail) => [detail.id, detail]));

    expect(byId.email?.value).toBe('hello@example.com');
    expect(byId.email?.action?.href).toBe('mailto:hello@example.com');
    expect(byId.phone?.value).toBe('+1 (555) 014-2290');
    expect(byId.phone?.action?.href).toBe('tel:+15550142290');
    expect(byId.clinic?.value).toBe('Fort Worth, Texas');
    expect(byId.hours).toEqual(CONTACT_DETAILS.find(({ id }) => id === 'hours'));
  });

  it('keeps ours for anything the admin app left empty', () => {
    const details = contactDetailsFrom({
      ...PRACTICE,
      email: null,
      phone: null,
      address: null,
    });

    expect(details).toEqual(CONTACT_DETAILS);
    expect(contactDetailsFrom(null)).toBe(CONTACT_DETAILS);
  });
});

describe('socialLinksFrom', () => {
  it('links only the profiles with a web address', () => {
    expect(socialLinksFrom(PRACTICE)).toEqual([
      { id: 'tiktok', label: 'TikTok' },
      { id: 'youtube', label: 'YouTube' },
      { id: 'instagram', label: 'Instagram', href: 'https://instagram.com/reclaim' },
      { id: 'facebook', label: 'Facebook' },
    ]);
    expect(socialLinksFrom(null).every(({ href }) => href === undefined)).toBe(true);
  });
});

describe('legalDocFrom', () => {
  const page = {
    slug: 'privacy',
    title: 'Privacy policy',
    version: 3,
    updatedAt: '2026-12-18T09:30:00.000Z',
    body: [
      'How we look after your information.',
      '',
      'Read this with our [terms](/terms).',
      '',
      '## What we collect',
      'Your name.',
      '## What we collect',
      'And your answers.',
    ].join('\n'),
  };

  it('turns the page into our legal layout: intro, numbered sections, date', () => {
    const doc = legalDocFrom(page, PRIVACY_POLICY);

    expect(doc.title).toBe('Privacy policy');
    expect(doc.intro).toBe('How we look after your information.');
    expect(doc.updated).toBe('2026-12-18');
    expect(doc.sections.map(({ id, title }) => [id, title])).toEqual([
      ['overview', 'Overview'],
      ['what-we-collect', 'What we collect'],
      ['what-we-collect-2', 'What we collect'],
    ]);
  });

  it('makes one section from a page without headings, and keeps our intro without one', () => {
    const doc = legalDocFrom(
      { ...page, body: '- One rule\n- Another', updatedAt: null },
      PRIVACY_POLICY,
    );

    expect(doc.intro).toBe(PRIVACY_POLICY.intro);
    expect(doc.updated).toBe(PRIVACY_POLICY.updated);
    expect(doc.sections).toEqual([
      {
        id: 'privacy-policy',
        title: 'Privacy policy',
        blocks: [{ type: 'list', items: [['One rule'], ['Another']] }],
      },
    ]);
  });

  it('keeps ours when the page is missing, empty or only an intro', () => {
    expect(legalDocFrom(null, PRIVACY_POLICY)).toBe(PRIVACY_POLICY);
    expect(legalDocFrom({ ...page, body: '  ' }, PRIVACY_POLICY)).toBe(PRIVACY_POLICY);
    expect(legalDocFrom({ ...page, body: 'Just a line.' }, PRIVACY_POLICY)).toBe(PRIVACY_POLICY);
  });
});
