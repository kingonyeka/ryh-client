import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { api, apiBlob, ApiError } from '@/lib/api-client';
import { getCurrentAccount } from '@/lib/auth';
import { saveFile } from '@/lib/save-file';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import { COURSES_IN_PROGRESS, makeCertificate } from '../../test-data';
import { badgeOf } from './CertificateSheet';
import { CertificateScreen } from './CertificateScreen';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn() }),
}));
jest.mock('@/lib/auth', () => ({
  ...jest.requireActual('@/lib/auth'),
  getCurrentAccount: jest.fn(),
}));
jest.mock('@/lib/api-client', () => ({
  ...jest.requireActual('@/lib/api-client'),
  api: jest.fn(),
  apiBlob: jest.fn(),
}));
jest.mock('@/lib/save-file', () => ({ saveFile: jest.fn() }));

const PROGRAM = makeCertificate({
  summary: 'has completed all 12 weeks of the Metabolic Reset Program.',
});
const COURSE = makeCertificate({
  id: 'cert-2',
  kind: 'course',
  title: 'Metabolic Masterclass',
  completedAt: '2027-02-01T10:00:00.000Z',
});

function answer(certificate: unknown, earned = [PROGRAM, COURSE]) {
  jest.mocked(api).mockImplementation(async (path) => {
    if (path === '/certificates/cert-1') {
      if (certificate instanceof Error) throw certificate;
      return certificate;
    }
    if (path === '/certificates') return { certificates: earned };
    if (path === '/courses/mine') return COURSES_IN_PROGRESS;
    throw new ApiError(404, { status: 404 });
  });
}

async function renderCertificate() {
  renderWithClient(<CertificateScreen id="cert-1" />);
  return screen.findByRole('figure', { name: 'Certificate RYH-MR-1001' });
}

describe('CertificateScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.mocked(getCurrentAccount).mockResolvedValue(TEST_ACCOUNT);
  });

  it('shows the member their certificate, with ways to share it (CF·01)', async () => {
    const user = userEvent.setup();
    jest.mocked(apiBlob).mockResolvedValue({ blob: new Blob(['%PDF']), filename: 'cert.pdf' });
    answer(PROGRAM);
    const sheet = await renderCertificate();

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Your certificate' }),
    ).toBeVisible();
    expect(screen.getByText('12-Week Metabolic Reset · awarded to Jane Test')).toBeVisible();
    expect(sheet).toHaveTextContent('This is to celebrate that');
    expect(sheet).toHaveTextContent('12 / 12weeks');
    expect(screen.getByRole('link', { name: 'Back to Learn' })).toHaveAttribute('href', '/learn');

    const details = screen.getByRole('region', { name: 'Certificate details' });
    expect(details).toHaveTextContent('Completed');
    expect(details).toHaveTextContent('Signed byDr. Dieter, Lead Physician');
    expect(details).toHaveTextContent('Certificate IDRYH-MR-1001');
    expect(details).toHaveTextContent(
      'Anyone with the link can check it at app.example.com/certificates/cert-1',
    );
    expect(screen.getByRole('link', { name: 'Add to LinkedIn' })).toHaveAttribute(
      'href',
      expect.stringContaining('linkedin.com'),
    );

    const row = screen.getByRole('region', { name: 'Your certificates' });
    expect(within(row).getByRole('link', { current: 'page' })).toHaveTextContent('Viewing');
    expect(within(row).getByRole('link', { name: /Metabolic Masterclass/ })).toHaveAttribute(
      'href',
      '/certificates/cert-2',
    );
    expect(row).toHaveTextContent('Finish 30 lessons to earn it');

    await user.click(screen.getByRole('button', { name: 'Download PDF' }));
    await waitFor(() => expect(saveFile).toHaveBeenCalledWith(expect.any(Blob), 'cert.pdf'));
    const writeText = jest.spyOn(navigator.clipboard, 'writeText');
    await user.click(screen.getByRole('button', { name: 'Copy link' }));
    await waitFor(() =>
      expect(writeText).toHaveBeenCalledWith('https://app.example.com/certificates/cert-1'),
    );
  });

  it('zooms the certificate and prints it', async () => {
    const user = userEvent.setup();
    const print = jest.spyOn(window, 'print').mockImplementation(() => undefined);
    answer(PROGRAM);
    await renderCertificate();

    expect(screen.getByText('100%')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Zoom in' }));
    await user.click(screen.getByRole('button', { name: 'Zoom in' }));
    expect(screen.getByText('150%')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Zoom in' })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Zoom out' }));
    expect(screen.getByText('125%')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Print' }));
    expect(print).toHaveBeenCalled();
  });

  it('shows anyone else the certificate, without the member’s tools', async () => {
    jest.mocked(getCurrentAccount).mockResolvedValue(null);
    answer(PROGRAM);
    await renderCertificate();

    expect(
      screen.getByRole('heading', { level: 1, name: 'Certificate of completion' }),
    ).toBeVisible();
    expect(screen.getByRole('region', { name: 'Certificate details' })).toBeVisible();
    expect(screen.queryByRole('link', { name: 'Back to Learn' })).not.toBeInTheDocument();
    expect(
      screen.queryByRole('region', { name: 'Share your achievement' }),
    ).not.toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Your certificates' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Download PDF' })).toBeVisible();
  });

  it('says when a certificate is no longer valid', async () => {
    answer({ ...PROGRAM, valid: false }, [COURSE]);
    await renderCertificate();

    expect(screen.getByRole('alert')).toHaveTextContent('This certificate is no longer valid.');
  });

  it.each([
    [
      new ApiError(404, { status: 404, code: 'certificate_not_found' }),
      "We couldn't find this certificate",
    ],
    [new ApiError(500, { status: 500 }), "We couldn't load this certificate"],
  ])('explains a link it can’t show (%#)', async (error, title) => {
    answer(error);
    renderWithClient(<CertificateScreen id="cert-1" />);

    expect(await screen.findByText(title, {}, { timeout: 5000 })).toBeVisible();
  });
});

describe('badgeOf', () => {
  it('counts weeks for the program and lessons for a course', () => {
    expect(
      badgeOf({ kind: 'course', summary: '', achievements: '13 modules · 48 lessons' }),
    ).toEqual({
      count: '48 / 48',
      unit: 'lessons',
    });
    expect(badgeOf({ kind: 'course', summary: '', achievements: 'Done' })).toBeUndefined();
  });
});
