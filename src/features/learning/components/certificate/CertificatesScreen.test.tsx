import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { api, apiBlob, ApiError } from '@/lib/api-client';
import { getCurrentAccount } from '@/lib/auth';
import { saveFile } from '@/lib/save-file';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import { COURSES_IN_PROGRESS, makeCertificate, NO_COURSES } from '../../test-data';
import { CertificatesScreen } from './CertificatesScreen';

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

const BLOOD_SUGAR = makeCertificate({
  id: 'cert-3',
  number: 'RYH-CR-1480',
  kind: 'course',
  title: 'Blood Sugar Basics',
  achievements: '4 modules · 12 lessons',
  completedAt: '2026-12-20T10:00:00.000Z',
});
const LABELS = makeCertificate({
  id: 'cert-4',
  number: 'RYH-CR-1391',
  kind: 'course',
  title: 'Reading Food Labels',
  achievements: '3 lessons · 22 min',
  completedAt: '2026-11-02T10:00:00.000Z',
  valid: false,
});
const PROGRAM = makeCertificate({ number: 'RYH-MR-0417' });

function answer(certificates: unknown, mine = COURSES_IN_PROGRESS) {
  jest.mocked(api).mockImplementation(async (path) => {
    if (path === '/certificates') {
      if (certificates instanceof Error) throw certificates;
      return { certificates };
    }
    if (path === '/courses/mine') return mine;
    throw new ApiError(404, { status: 404 });
  });
}

describe('CertificatesScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.mocked(getCurrentAccount).mockResolvedValue(TEST_ACCOUNT);
  });

  it('lists every certificate, with filters, Download PDF and View (CT·01)', async () => {
    const user = userEvent.setup();
    jest.mocked(apiBlob).mockResolvedValue({ blob: new Blob(['%PDF']), filename: 'cert.pdf' });
    answer([BLOOD_SUGAR, LABELS, PROGRAM]);
    renderWithClient(<CertificatesScreen />);

    expect(screen.getByRole('heading', { level: 1, name: 'Your certificates' })).toBeVisible();
    expect(screen.getByRole('status', { name: 'Loading your certificates' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to Learn' })).toHaveAttribute('href', '/learn');
    expect(await screen.findByRole('heading', { name: 'Blood Sugar Basics' })).toBeVisible();

    const rows = screen.getAllByRole('listitem');
    expect(rows).toHaveLength(3);
    expect(rows[0]).toHaveTextContent('4 modules · 12 lessons');
    expect(rows[0]).toHaveTextContent('RYH-CR-1480');
    expect(rows[0]).toHaveTextContent('Completed 20 Dec 2026');
    expect(
      within(rows[0]!).getByRole('link', { name: 'View: Blood Sugar Basics' }),
    ).toHaveAttribute('href', '/certificates/cert-3');
    // A withdrawn one says so, and has no PDF to give.
    expect(rows[1]).toHaveTextContent('No longer valid');
    expect(within(rows[1]!).queryByRole('button', { name: /Download PDF/ })).toBeNull();
    expect(
      screen.getByText(/Anyone you send it to can check it's real, without signing in\./),
    ).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Download PDF: Blood Sugar Basics' }));
    await waitFor(() => expect(saveFile).toHaveBeenCalledWith(expect.any(Blob), 'cert.pdf'));

    const all = screen.getByRole('button', { name: 'All · 3' });
    expect(all).toHaveAttribute('aria-pressed', 'true');
    await user.click(screen.getByRole('button', { name: '12-week program · 1' }));
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    expect(screen.getByRole('heading', { name: '12-Week Metabolic Reset' })).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Courses · 2' }));
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
  });

  it('hides the filters when there is only one kind', async () => {
    answer([BLOOD_SUGAR]);
    renderWithClient(<CertificatesScreen />);

    expect(await screen.findByRole('heading', { name: 'Blood Sugar Basics' })).toBeVisible();
    expect(screen.queryByRole('button', { name: /^All/ })).not.toBeInTheDocument();
  });

  it('shows how to earn the first one, and the course closest to it (CT·02)', async () => {
    answer([]);
    renderWithClient(<CertificatesScreen />);

    expect(
      await screen.findByRole('heading', {
        name: 'Finish a course to earn your first certificate',
      }),
    ).toBeVisible();
    expect(screen.getByRole('link', { name: 'Go to Learn' })).toHaveAttribute('href', '/learn');
    const closest = await screen.findByRole('region', { name: 'Closest to a certificate' });
    const course = COURSES_IN_PROGRESS.inProgress[0]!;
    const { completedLessons, totalLessons } = course.progress;
    expect(closest).toHaveTextContent(`Closest to a certificate: ${course.title}`);
    expect(closest).toHaveTextContent(
      `${completedLessons} of ${totalLessons} lessons done · ${totalLessons - completedLessons} to go`,
    );
    expect(within(closest).getByRole('link', { name: 'Continue' })).toHaveAttribute(
      'href',
      expect.stringContaining(`/learn/${course.slug}`),
    );
  });

  it('leaves out the closest course when nothing is in progress', async () => {
    answer([], NO_COURSES);
    renderWithClient(<CertificatesScreen />);

    expect(await screen.findByRole('link', { name: 'Go to Learn' })).toBeVisible();
    expect(screen.queryByRole('region', { name: 'Closest to a certificate' })).toBeNull();
  });

  it('offers to try again when the list does not load', async () => {
    const user = userEvent.setup();
    answer(new ApiError(500, { status: 500 }));
    renderWithClient(<CertificatesScreen />);

    expect(
      await screen.findByText("We couldn't load your certificates", {}, { timeout: 5000 }),
    ).toBeVisible();
    answer([BLOOD_SUGAR]);
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('heading', { name: 'Blood Sugar Basics' })).toBeVisible();
  });
});
