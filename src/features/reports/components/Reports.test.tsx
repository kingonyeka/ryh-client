import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { api, apiBlob, ApiError } from '@/lib/api-client';
import { getCurrentAccount } from '@/lib/auth';
import { saveFile } from '@/lib/save-file';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import {
  assessmentOnlyAnswers,
  FIRST_REPORT_ID,
  FOLLOW_UP_ID,
  makeReviewedAssessment,
  reportsAnswers,
} from '../test-answers';
import { makeReport } from '../test-data';
import { AssessmentReportScreen } from './AssessmentReportScreen';
import { ReportScreen } from './ReportScreen';
import { ReportsScreen } from './ReportsScreen';

const mockReplace = jest.fn();
let mockSearch = '';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn(), replace: mockReplace }),
  useSearchParams: () => new URLSearchParams(mockSearch),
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

const mockApi = jest.mocked(api);
const PDF = { blob: new Blob(['%PDF']), filename: 'Reclaim.pdf' };

function answerWith(answers: Record<string, unknown>) {
  mockApi.mockImplementation(async (path) => {
    if (!(path in answers)) throw new ApiError(404, { code: 'report_not_found' });
    return answers[path];
  });
}

/** The same answers, with one path failing. */
function failing(answers: Record<string, unknown>, broken: string) {
  mockApi.mockImplementation(async (path) => {
    if (path === broken) throw new ApiError(500, {});
    return answers[path];
  });
}

beforeEach(() => {
  jest.resetAllMocks();
  mockSearch = '';
  jest.mocked(getCurrentAccount).mockResolvedValue(TEST_ACCOUNT);
  jest.mocked(apiBlob).mockResolvedValue(PDF);
});

const NOW = new Date();
const region = (name: string | RegExp) => screen.getByRole('region', { name });

describe('ReportsScreen', () => {
  it('lists the reports and the assessment, each with its page and its document', async () => {
    answerWith(reportsAnswers(NOW));
    renderWithClient(<ReportsScreen />);

    expect(screen.getByRole('status', { name: 'Loading your reports' })).toBeInTheDocument();
    const open = await screen.findAllByRole('link', { name: /^Open report/ });
    expect(open.map((link) => link.getAttribute('href'))).toEqual([
      `/reports/${FOLLOW_UP_ID}`,
      `/reports/${FIRST_REPORT_ID}`,
      '/reports/assessment',
    ]);
    expect(
      screen.getAllByRole('link', { name: /^PDF/ }).map((link) => link.getAttribute('href')),
    ).toEqual([
      `/reports/${FOLLOW_UP_ID}/pdf`,
      `/reports/${FIRST_REPORT_ID}/pdf`,
      '/reports/assessment/pdf',
    ]);
    expect(
      screen.getByRole('heading', { name: /^Follow-up consultation report/ }),
    ).toHaveTextContent('New');
    expect(screen.getByText(/You have 2 reports\./)).toBeInTheDocument();
  });

  it('searches and filters, and can show them all again', async () => {
    const user = userEvent.setup();
    answerWith(reportsAnswers(NOW));
    renderWithClient(<ReportsScreen />);

    await user.type(await screen.findByRole('searchbox', { name: 'Search reports' }), 'follow-up');
    expect(screen.getAllByRole('link', { name: /^Open report/ })).toHaveLength(1);
    expect(screen.getByText('1 report')).toBeInTheDocument();

    await user.type(screen.getByRole('searchbox'), ' nothing');
    expect(screen.getByText('No reports match')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Show all reports' }));
    expect(screen.getAllByRole('link', { name: /^Open report/ })).toHaveLength(3);

    await user.selectOptions(screen.getByRole('combobox', { name: 'Dates' }), 'Last 30 days');
    expect(screen.getAllByRole('link', { name: /^Open report/ })).toHaveLength(1);
  });

  it('says how to get a first report', async () => {
    answerWith({ '/reports': { reports: [] } });
    renderWithClient(<ReportsScreen />);

    expect(await screen.findByRole('heading', { name: 'No reports yet' })).toBeVisible();
    expect(screen.getByRole('link', { name: 'Take the assessment' })).toHaveAttribute(
      'href',
      '/assessment',
    );
  });

  it('offers to try again', async () => {
    const user = userEvent.setup();
    failing(reportsAnswers(NOW), '/reports');
    renderWithClient(<ReportsScreen />);

    expect(await screen.findByRole('alert')).toHaveTextContent("We couldn't load your reports");
    answerWith(reportsAnswers(NOW));
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findAllByRole('link', { name: /^Open report/ })).toHaveLength(3);
  });

  it('sends signed-out visitors to log in, and back', async () => {
    jest.mocked(getCurrentAccount).mockResolvedValue(null);
    renderWithClient(<ReportsScreen />);

    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/login?next=%2Freports'));
  });
});

describe('ReportScreen', () => {
  it('puts the assessment and the consultation together for the first visit (RP·04)', async () => {
    answerWith(reportsAnswers(NOW));
    renderWithClient(<ReportScreen reportId={FIRST_REPORT_ID} />);

    expect(
      await screen.findByRole('heading', { name: 'Your Metabolic-Weight Profile' }),
    ).toBeVisible();
    expect(
      screen.getByRole('img', { name: /Your driver scores: Belly & waist 4.5/ }),
    ).toBeVisible();
    expect(region('Your measurements')).toHaveTextContent('Waist108 cm');
    expect(region("Dr. Dieter's recommendations for you")).toHaveTextContent('3 recommendations');
    expect(region('Your next steps')).toHaveTextContent('Follow-up: Check in after 4 weeks.');
    expect(await screen.findByRole('link', { name: 'See the program' })).toHaveAttribute(
      'href',
      '/coaching',
    );
    expect(region('12-Week Metabolic Reset')).toHaveTextContent('Your $149 credit comes off');
  });

  it('shows a follow-up on its own, opening one part after another (P2·32)', async () => {
    const user = userEvent.setup();
    answerWith(reportsAnswers(NOW));
    renderWithClient(<ReportScreen reportId={FOLLOW_UP_ID} />);

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Your consultation report' }),
    ).toBeVisible();
    expect(screen.queryByText('Your Metabolic-Weight Profile')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Your plan/ })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
    const steps = screen.getByRole('button', { name: /^Your next steps/ });
    expect(steps).toHaveAttribute('aria-expanded', 'false');
    await user.click(steps);
    expect(screen.getByText('Start on Monday.')).toBeVisible();
  });

  it('saves, shares, opens or prints it from the More menu', async () => {
    const user = userEvent.setup();
    answerWith(reportsAnswers(NOW));
    renderWithClient(<ReportScreen reportId={FOLLOW_UP_ID} />);

    const more = await screen.findByRole('button', { name: 'More' });
    await user.click(more);
    expect(screen.getByRole('menuitem', { name: 'Print' })).toHaveAttribute(
      'href',
      `/reports/${FOLLOW_UP_ID}/pdf?print=1`,
    );
    expect(screen.getByRole('menuitem', { name: 'View as a document' })).toBeVisible();
    await user.click(screen.getByRole('menuitem', { name: 'Download PDF' }));
    await waitFor(() => expect(saveFile).toHaveBeenCalledWith(expect.any(File), 'Reclaim.pdf'));
    expect(apiBlob).toHaveBeenCalledWith(`/reports/${FOLLOW_UP_ID}/pdf`);

    await user.click(more);
    await user.click(screen.getByRole('menuitem', { name: 'Share' }));
    await waitFor(() => expect(saveFile).toHaveBeenCalledTimes(2));
  });

  it('asks the care team about it', async () => {
    const user = userEvent.setup();
    answerWith(reportsAnswers(NOW));
    renderWithClient(<ReportScreen reportId={FOLLOW_UP_ID} />);

    await user.click(await screen.findByRole('button', { name: 'Ask a question' }));
    const dialog = screen.getByRole('dialog', { name: 'Ask a question' });
    expect(await within(dialog).findByRole('textbox')).toBeVisible();
    await user.click(within(dialog).getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  });

  it('leaves out every part that was left empty', async () => {
    const answers = reportsAnswers(NOW);
    const empty = makeReport({ id: FIRST_REPORT_ID, visitDate: reportVisit(answers) });
    const content = {
      ...empty.content,
      whatWeFound: [],
      plan: [],
      nextSteps: [],
      followUp: '',
      recommendation: { offerSlug: 'none', reason: '' },
    };
    answerWith({ ...answers, [`/reports/${FIRST_REPORT_ID}`]: { ...empty, content } });
    renderWithClient(<ReportScreen reportId={FIRST_REPORT_ID} />);

    await screen.findByRole('region', { name: 'Summary' });
    for (const name of ['What we found', 'Your next steps']) {
      expect(screen.queryByRole('region', { name })).not.toBeInTheDocument();
    }
    expect(screen.queryByText(/recommends/)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ask a question' })).toBeVisible();
  });

  it('says when it is not there, or could not load', async () => {
    const user = userEvent.setup();
    const { [`/reports/${FIRST_REPORT_ID}`]: _report, ...rest } = reportsAnswers(NOW);
    answerWith(rest);
    const { unmount } = renderWithClient(<ReportScreen reportId={FIRST_REPORT_ID} />);
    expect(await screen.findByText("We couldn't find this report")).toBeVisible();
    unmount();

    failing(reportsAnswers(NOW), `/reports/${FIRST_REPORT_ID}`);
    renderWithClient(<ReportScreen reportId={FIRST_REPORT_ID} />);
    expect(await screen.findByRole('alert')).toHaveTextContent("We couldn't load your report");
    answerWith(reportsAnswers(NOW));
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('region', { name: 'Summary' })).toBeVisible();
  });
});

/** When the first report's visit was, so a changed copy keeps its place. */
function reportVisit(answers: Record<string, unknown>) {
  return (answers[`/reports/${FIRST_REPORT_ID}`] as { visitDate: string }).visitDate;
}

describe('AssessmentReportScreen', () => {
  it('shows the answers so far and what the consultation adds (RP·02)', async () => {
    const user = userEvent.setup();
    answerWith(assessmentOnlyAnswers(NOW));
    renderWithClient(<AssessmentReportScreen />);

    expect(
      await screen.findByRole('heading', { name: "Here's your Metabolic-Weight Profile, Jane" }),
    ).toBeVisible();
    expect(screen.getByText('Assessment only')).toBeVisible();
    expect(screen.getByText('Dr. Dieter completes this on your call.')).toBeVisible();
    expect(region('What you told us')).toHaveTextContent('6 of 12 answered');
    expect(await screen.findByRole('link', { name: 'Book consultation · $149' })).toHaveAttribute(
      'href',
      '/book/time?type=fit',
    );
    expect(region('Unlock your full report')).toHaveTextContent('within 90 days');

    await user.click(screen.getByRole('button', { name: 'Download PDF' }));
    await waitFor(() =>
      expect(apiBlob).toHaveBeenCalledWith('/assessments/asm-1/profile/pdf', expect.anything()),
    );
  });

  it('points to the full report once Dr. Dieter has been through it', async () => {
    answerWith(reportsAnswers(NOW));
    renderWithClient(<AssessmentReportScreen />);

    expect(await screen.findByRole('link', { name: 'Open the full report' })).toHaveAttribute(
      'href',
      `/reports/${FIRST_REPORT_ID}`,
    );
    expect(screen.getByText('Approved')).toBeVisible();
    expect(screen.queryByText('Unlock your full report')).not.toBeInTheDocument();
  });

  it('leaves drivers out, unlocked, when few were scored on the call', async () => {
    const answers = reportsAnswers(NOW);
    const reviewed = makeReviewedAssessment('2026-01-01T00:00:00Z');
    const drivers = reviewed.profile.drivers.map((driver, index) =>
      index > 1 ? { ...driver, score: null, level: null } : driver,
    );
    answerWith({
      ...answers,
      '/assessments/latest': { ...reviewed, profile: { ...reviewed.profile, drivers } },
    });
    renderWithClient(<AssessmentReportScreen />);

    await screen.findByRole('link', { name: 'Open the full report' });
    expect(screen.queryByText('Dr. Dieter completes this on your call.')).not.toBeInTheDocument();
    expect(screen.queryByRole('img', { name: /driver scores/ })).not.toBeInTheDocument();
  });

  it('offers the assessment to someone who has not taken it', async () => {
    answerWith({ '/reports': { reports: [] } });
    renderWithClient(<AssessmentReportScreen />);

    expect(await screen.findByRole('link', { name: 'Take the assessment' })).toBeVisible();
  });

  it('offers to try again', async () => {
    failing(assessmentOnlyAnswers(NOW), '/assessments/latest');
    renderWithClient(<AssessmentReportScreen />);

    expect(await screen.findByRole('alert')).toHaveTextContent("We couldn't load your assessment");
  });
});
