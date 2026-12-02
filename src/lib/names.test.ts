import { getFirstName } from './names';

describe('getFirstName', () => {
  it.each([
    ['Jane Test', 'Jane'],
    ['  Jane   Test ', 'Jane'],
    ['Jane', 'Jane'],
    ['   ', ''],
  ])('%p → %p', (fullName, expected) => {
    expect(getFirstName(fullName)).toBe(expected);
  });
});
