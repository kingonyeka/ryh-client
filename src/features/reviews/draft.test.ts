import { draftFrom, isPoor, publicName, reviewBody, tagsFor } from './draft';
import { tagLabel } from './tags';
import { makeReview, REVIEW_OPTIONS } from './test-data';

describe('review draft', () => {
  it('starts from the saved review, else the stars tapped on Call ended', () => {
    expect(draftFrom(makeReview(), '2', REVIEW_OPTIONS)).toMatchObject({
      rating: 5,
      comment: 'Clear and kind.',
    });
    expect(draftFrom(null, '4', REVIEW_OPTIONS)).toMatchObject({
      rating: 4,
      tags: [],
      contactMe: true,
    });
    expect(draftFrom(null, '9', REVIEW_OPTIONS).rating).toBe(0);
    expect(draftFrom(null, null, REVIEW_OPTIONS).rating).toBe(0);
    expect(draftFrom(makeReview({ comment: null }), null, REVIEW_OPTIONS).comment).toBe('');
    // A good rating turned poor asks about contact afresh; a poor one keeps its answer.
    expect(draftFrom(makeReview(), null, REVIEW_OPTIONS).contactMe).toBe(true);
    expect(draftFrom(makeReview({ rating: 2 }), null, REVIEW_OPTIONS).contactMe).toBe(false);
  });

  it('offers the poor tags at 1–2 stars', () => {
    expect(isPoor(2, REVIEW_OPTIONS)).toBe(true);
    expect(isPoor(3, REVIEW_OPTIONS)).toBe(false);
    expect(isPoor(0, REVIEW_OPTIONS)).toBe(false);
    expect(tagsFor(1, REVIEW_OPTIONS)).toContain('video_problems');
    expect(tagsFor(4, REVIEW_OPTIONS)).toContain('listened');
  });

  it('saves only the tags offered, never shares a poor rating, and asks contact only then', () => {
    const draft = {
      rating: 2,
      tags: ['listened', 'video_problems'],
      comment: '  ',
      recommendScore: null,
      share: true,
      contactMe: true,
    };
    expect(reviewBody(draft, REVIEW_OPTIONS)).toEqual({
      rating: 2,
      tags: ['video_problems'],
      comment: null,
      recommendScore: null,
      share: false,
      contactMe: true,
    });
    expect(reviewBody({ ...draft, rating: 5, comment: ' Great ' }, REVIEW_OPTIONS)).toEqual({
      rating: 5,
      tags: ['listened'],
      comment: 'Great',
      recommendScore: null,
      share: true,
    });
  });

  it('shows first name and initial, as the website does', () => {
    expect(publicName('Jane Test')).toBe('Jane T.');
    expect(publicName('Jane Mary test')).toBe('Jane T.');
    expect(publicName('Jane')).toBe('Jane');
    expect(publicName('  ')).toBe('A member');
  });

  it('labels tags, including ones added later', () => {
    expect(tagLabel('practical_plan')).toBe('Clear next steps');
    expect(tagLabel('felt_heard_today')).toBe('Felt heard today');
  });
});
