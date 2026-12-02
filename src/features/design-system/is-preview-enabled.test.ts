import { isPreviewEnabled } from './is-preview-enabled';

describe('isPreviewEnabled', () => {
  it.each([
    ['development', true],
    ['test', true],
    ['production', false],
  ])('is %s → %s', (nodeEnv, expected) => {
    expect(isPreviewEnabled(nodeEnv)).toBe(expected);
  });

  it('reads the current environment by default', () => {
    expect(isPreviewEnabled()).toBe(true);
  });
});
