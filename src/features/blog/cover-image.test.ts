import { coverSrc } from './cover-image';

describe('coverSrc', () => {
  it('keeps covers from the hosts the app can load', () => {
    const url = 'https://res.cloudinary.com/reclaim/image/upload/a1c.jpg';
    expect(coverSrc(url)).toBe(url);
  });

  it('drops anything else', () => {
    expect(coverSrc(null)).toBeNull();
    expect(coverSrc('https://images.example.com/a1c.jpg')).toBeNull();
    expect(coverSrc('http://res.cloudinary.com/a1c.jpg')).toBeNull();
    expect(coverSrc('not a url')).toBeNull();
  });
});
