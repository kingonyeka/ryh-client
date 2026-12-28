import { hrefAt, parseStart, videoUrlAt } from './video-start';

describe('video-start', () => {
  it('reads whole seconds and ignores anything else', () => {
    expect(parseStart('42')).toBe(42);
    expect(parseStart('0')).toBe(0);
    for (const value of [undefined, '', '-3', '1.5', '1m', 'abc', ['1', '2']]) {
      expect(parseStart(value)).toBeUndefined();
    }
  });

  it('adds the moment to a page and to the video, replacing the saved start', () => {
    expect(hrefAt('/learn/a/lessons/b', 42.9)).toBe('/learn/a/lessons/b?t=42');
    expect(videoUrlAt('https://player.vimeo.com/video/1?h=a#t=1m30s', 42)).toBe(
      'https://player.vimeo.com/video/1?h=a#t=42s',
    );
    expect(videoUrlAt('https://player.vimeo.com/video/1', 0)).toBe(
      'https://player.vimeo.com/video/1#t=0s',
    );
  });
});
