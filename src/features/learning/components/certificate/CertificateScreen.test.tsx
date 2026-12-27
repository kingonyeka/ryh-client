import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { api, apiBlob, ApiError } from '@/lib/api-client';
import { getCurrentAccount } from '@/lib/auth';
import { saveFile } from '@/lib/save-file';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import { COURSE_PRODUCTS, COURSES_IN_PROGRESS, makeCertificate, makeCourse } from '../../test-data';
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

/** A course they don't have, for "What's next" (CT·03). */
const GUT = makeCourse({
  id: 'course-9',
  slug: 'gut-health-reset',
  title: 'Gut Health Reset',
  lessons: 12,
  purchase: { kind: 'course', refId: 'gut-health-reset' },
});
const OWNED = COURSES_IN_PROGRESS.inProgress[0]!;
const REVOKED = {
  ...PROGRAM,
  valid: false,
  revokedAt: '2026-12-18T10:00:00.000Z',
  revokeReason: 'Issued by mistake.',
};

function answer(certificate: unknown, earned = [PROGRAM, COURSE]) {
  jest.mocked(api).mockImplementation(async (path) => {
    if (path === '/certificates/cert-1') {
      if (certificate instanceof Error) throw certificate;
      return certificate;
    }
    if (path === '/certificates') return { certificates: earned };
    if (path === '/courses/mine') return COURSES_IN_PROGRESS;
    if (path === '/courses') return { courses: [{ ...OWNED, hasAccess: true }, GUT] };
    if (path === '/products') {
      return {
        products: [
          ...COURSE_PRODUCTS,
          {
            id: 'id-gut',
            slug: 'gut-health-reset',
            kind: 'course',
            refId: 'gut-health-reset',
            name: 'Gut Health Reset',
            prices: [{ currency: 'USD', unitAmount: 44_900 }],
          },
        ],
      };
    }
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

  it('shows the member their certificate, with ways to share it and what is next (CT·03)', async () => {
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
    expect(screen.getByRole('link', { name: 'Back to Your certificates' })).toHaveAttribute(
      'href',
      '/certificates',
    );
    expect(screen.getByText(/Program complete ·/)).toBeVisible();
    expect(screen.queryByText('Verified certificate', { selector: 'p.text-title' })).toBeNull();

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
    expect(row).toHaveTextContent('RYH-MR-1001 · Earned 17 Jan 2027');
    expect(row).not.toHaveTextContent('to earn it');

    const next = screen.getByRole('region', { name: 'Keep going with Gut Health Reset' });
    expect(next).toHaveTextContent('12 lessons · $449');
    expect(within(next).getByRole('link', { name: 'View course' })).toHaveAttribute(
      'href',
      '/learn/gut-health-reset',
    );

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

  it('shows anyone with the link the certificate check (CT·04)', async () => {
    jest.mocked(getCurrentAccount).mockResolvedValue(null);
    answer(PROGRAM);
    await renderCertificate();

    expect(screen.getByRole('heading', { level: 1, name: 'Certificate check' })).toBeVisible();
    expect(screen.getByText('Verified certificate')).toBeVisible();
    expect(
      screen.getByText(
        'Reclaim Your Health issued certificate RYH-MR-1001 to Jane Test on 17 Jan 2027.',
      ),
    ).toBeVisible();
    const details = screen.getByRole('region', { name: 'Certificate details' });
    expect(details).not.toHaveTextContent('Anyone with the link can check it');
    expect(screen.getByRole('region', { name: 'Who can see this' })).toHaveTextContent(
      "They don't need an account.",
    );
    expect(screen.queryByRole('link', { name: /^Back to/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Share' })).not.toBeInTheDocument();
    expect(
      screen.queryByRole('region', { name: 'Share your achievement' }),
    ).not.toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Your certificates' })).not.toBeInTheDocument();
    expect(screen.queryByText(/Keep going with/)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Download PDF' })).toBeVisible();
  });

  it('says a withdrawn certificate is no longer valid, and who to ask (CT·05)', async () => {
    jest.mocked(getCurrentAccount).mockResolvedValue(null);
    answer(REVOKED);
    renderWithClient(<CertificateScreen id="cert-1" />);

    expect(
      await screen.findByRole('figure', { name: 'Certificate RYH-MR-1001, no longer valid' }),
    ).toHaveTextContent('No longer valid');
    expect(screen.getByRole('alert')).toHaveTextContent(
      "This certificate is no longer validReclaim Your Health withdrew certificate RYH-MR-1001 on 18 Dec 2026. It can't be used as proof of completion.Reason: Issued by mistake.",
    );
    expect(screen.getByRole('region', { name: 'Certificate details' })).toHaveTextContent(
      'StatusWithdrawn 18 Dec 2026',
    );
    expect(screen.queryByRole('button', { name: 'Download PDF' })).not.toBeInTheDocument();
    const questions = screen.getByRole('region', { name: 'Questions about this certificate?' });
    expect(questions).toHaveTextContent('and quote RYH-MR-1001.');
    expect(within(questions).getByRole('link')).toHaveAttribute(
      'href',
      expect.stringMatching(/^mailto:/),
    );
  });

  it('tells the member their own certificate was withdrawn, without the tools', async () => {
    answer(REVOKED);
    renderWithClient(<CertificateScreen id="cert-1" />);

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Your certificate' }),
    ).toBeVisible();
    expect(screen.getByRole('alert')).toHaveTextContent('This certificate is no longer valid');
    expect(screen.queryByRole('button', { name: 'Share' })).not.toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Share your achievement' })).toBeNull();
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
