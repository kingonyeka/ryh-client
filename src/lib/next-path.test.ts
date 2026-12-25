import { safeNextPath, withFrom, withNext } from './next-path';

describe('safeNextPath', () => {
  it('keeps paths on this site', () => {
    expect(safeNextPath('/enroll/cohort')).toBe('/enroll/cohort');
    expect(safeNextPath('/book?option=reset')).toBe('/book?option=reset');
  });

  it('refuses anything that could leave the site, or nothing at all', () => {
    for (const raw of [
      'https://evil.example',
      '//evil.example',
      '/\\evil.example',
      'home',
      '',
      null,
    ]) {
      expect(safeNextPath(raw)).toBeNull();
    }
  });
});

describe('withNext', () => {
  it('adds the page to return to, or leaves the link alone', () => {
    expect(withNext('/login', '/enroll/cohort')).toBe('/login?next=%2Fenroll%2Fcohort');
    expect(withNext('/signup?ref=a', '/x')).toBe('/signup?ref=a&next=%2Fx');
    expect(withNext('/login', null)).toBe('/login');
  });
});

describe('withFrom', () => {
  it('adds the page a flow was opened from, or leaves the link alone', () => {
    expect(withFrom('/enroll/check', '/coaching')).toBe('/enroll/check?from=%2Fcoaching');
    expect(withFrom('/enroll/check?step=sex', '/coaching')).toBe(
      '/enroll/check?step=sex&from=%2Fcoaching',
    );
    expect(withFrom('/enroll/check', undefined)).toBe('/enroll/check');
  });
});
