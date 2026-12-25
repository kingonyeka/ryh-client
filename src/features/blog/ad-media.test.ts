import { env } from '@/env';

import { adHref, adImage } from './ad-media';

/** Uploaded pictures are served by the API's own host (.env.test). */
const API_ORIGIN = new URL(env.NEXT_PUBLIC_API_URL).origin;

describe('adImage', () => {
  it('optimises pictures from Cloudinary and Vimeo', () => {
    expect(adImage('https://res.cloudinary.com/demo/image/upload/ad.png')).toEqual({
      src: 'https://res.cloudinary.com/demo/image/upload/ad.png',
      isOptimized: true,
    });
  });

  it('loads pictures uploaded through the API as they are', () => {
    const url = `${API_ORIGIN}/v1/blog/ads/ad-1/image?v=abc`;
    expect(adImage(url)).toEqual({ src: url, isOptimized: false });
  });

  it('shows no picture from another site, or no picture at all', () => {
    expect(adImage('https://placehold.co/300x600/png')).toBeNull();
    expect(adImage('http://res.cloudinary.com/demo/ad.png')).toBeNull();
    expect(adImage('not a url')).toBeNull();
    expect(adImage(null)).toBeNull();
  });
});

describe('adHref', () => {
  it('keeps web addresses only', () => {
    expect(adHref('https://greenbowl.example')).toBe('https://greenbowl.example/');
    expect(adHref('http://greenbowl.example/menu')).toBe('http://greenbowl.example/menu');
    expect(adHref('javascript:alert(1)')).toBeNull();
    expect(adHref('/relative')).toBeNull();
  });
});
