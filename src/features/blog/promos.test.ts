import { pickArticlePromos, PROMOTED_COURSE_SLUG, showableAds } from './promos';
import { makeAd, makeRelatedCourse } from './test-data';

const NO_ADS = { sidebarAds: [], inArticleAds: [] };

describe('pickArticlePromos', () => {
  it('fills both spots with our own promos when nothing is booked', () => {
    expect(pickArticlePromos({ course: null, ...NO_ADS })).toEqual({
      side: { kind: 'program' },
      inline: { kind: 'course' },
    });
  });

  it('shows the related course on the side before any ad', () => {
    const course = makeRelatedCourse();
    const ad = makeAd();
    expect(pickArticlePromos({ course, sidebarAds: [ad], inArticleAds: [] }).side).toEqual({
      kind: 'course',
      course,
    });
    expect(pickArticlePromos({ course: null, sidebarAds: [ad], inArticleAds: [] }).side).toEqual({
      kind: 'ad',
      ad,
    });
  });

  it('puts a partner’s ad in the text, else our course unless the side card shows it', () => {
    const ad = makeAd({ placement: 'in_article' });
    expect(pickArticlePromos({ course: null, sidebarAds: [], inArticleAds: [ad] }).inline).toEqual({
      kind: 'ad',
      ad,
    });
    const promoted = makeRelatedCourse({ slug: PROMOTED_COURSE_SLUG });
    expect(pickArticlePromos({ course: promoted, ...NO_ADS }).inline).toBeNull();
  });
});

describe('showableAds', () => {
  it('drops ads with no headline or a link that isn’t a web page', () => {
    const good = makeAd();
    expect(
      showableAds([
        makeAd({ headline: null }),
        makeAd({ headline: '  ' }),
        makeAd({ linkUrl: 'javascript:alert(1)' }),
        good,
      ]),
    ).toEqual([good]);
  });
});
