import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { api, apiBlob, ApiError } from '@/lib/api-client';
import { getCurrentAccount } from '@/lib/auth';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import {
  assessmentOnlyAnswers,
  FIRST_REPORT_ID,
  FOLLOW_UP_ID,
  reportsAnswers,
} from '../../test-answers';
import { AssessmentDocument } from './AssessmentDocument';
import { ReportDocument } from './ReportDocument';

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
const page = (number: number) => screen.getByRole('region', { name: `Page ${number}` });
const titles = (sheet: HTMLElement) =>
  within(sheet)
    .getAllByRole('heading', { level: 2 })
    .map((heading) => heading.textContent);

beforeEach(() => {
  Element.prototype.scrollIntoView = jest.fn();
  window.print = jest.fn();
});

describe('ReportDocument', () => {
  it('lays the full report out over three numbered pages (RP·05)', async () => {
    answerWith(reportsAnswers(NOW));
    renderWithClient(<ReportDocument reportId={FIRST_REPORT_ID} />);

    expect(screen.getByRole('status', { name: 'Loading your report' })).toBeInTheDocument();
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Your full health report' }),
    ).toBeVisible();
    expect(titles(page(1))).toEqual(['1Your result', '2What stands out']);
    expect(titles(page(2))).toEqual([
      '3Summary',
      '4What we found',
      '5Your measurements',
      "6Dr. Dieter's recommendations",
    ]);
    await waitFor(() =>
      expect(titles(page(3))).toEqual([
        '7Small steps to start with',
        '8Follow-up',
        '9Your next step',
        '10Your answers',
      ]),
    );
    expect(page(3)).toHaveTextContent('Page 3 of 3');
    expect(screen.getByRole('region', { name: 'Next step' })).toHaveTextContent(
      /\$149 credited toward it.*50 days left/,
    );
  });

  it('keeps a follow-up to the consultation (F11·B)', async () => {
    answerWith(reportsAnswers(NOW));
    renderWithClient(<ReportDocument reportId={FOLLOW_UP_ID} />);

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Your consultation report' }),
    ).toBeVisible();
    expect(titles(page(1))).toEqual([
      '1Summary',
      '2What we found',
      "3Dr. Dieter's recommendations",
    ]);
    expect(screen.queryByRole('region', { name: 'Page 3' })).not.toBeInTheDocument();
  });

  it('moves between pages and follows the scroll', async () => {
    const user = userEvent.setup();
    answerWith(reportsAnswers(NOW));
    renderWithClient(<ReportDocument reportId={FIRST_REPORT_ID} />);
    await screen.findByRole('heading', { level: 1, name: 'Your full health report' });

    const controls = screen.getByRole('group', { name: 'Pages' });
    expect(within(controls).getByRole('button', { name: 'Previous page' })).toBeDisabled();
    await user.click(within(controls).getByRole('button', { name: 'Next page' }));
    expect(page(2).scrollIntoView).toHaveBeenCalledWith(
      expect.objectContaining({ block: 'start' }),
    );

    // The second page has reached the reading line; the third is still below it.
    [0, 100, 5000].forEach((top, index) => {
      page(index + 1).getBoundingClientRect = () => ({ top }) as DOMRect;
    });
    act(() => void fireEvent.scroll(window));
    expect(controls).toHaveTextContent('2 / 3');
    const thumbnails = screen.getByRole('navigation', { name: 'Pages' });
    expect(within(thumbnails).getByRole('button', { name: 'Page 2' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await user.click(within(thumbnails).getByRole('button', { name: 'Page 1' }));
    expect(Element.prototype.scrollIntoView).toHaveBeenCalledTimes(2);

    // At the very bottom it's the last page, however short that is.
    Object.defineProperty(window, 'scrollY', { configurable: true, value: 900 });
    act(() => void fireEvent.scroll(window));
    expect(controls).toHaveTextContent('3 / 3');
    Object.defineProperty(window, 'scrollY', { configurable: true, value: 0 });
  });

  it('zooms from 50% to 150%', async () => {
    const user = userEvent.setup();
    answerWith(reportsAnswers(NOW));
    renderWithClient(<ReportDocument reportId={FOLLOW_UP_ID} />);
    const zoom = await screen.findByRole('group', { name: 'Zoom' });

    const bigger = within(zoom).getByRole('button', { name: 'Zoom in' });
    await user.click(bigger);
    await user.click(bigger);
    expect(zoom).toHaveTextContent('150%');
    expect(bigger).toBeDisabled();
    await user.click(within(zoom).getByRole('button', { name: 'Zoom out' }));
    expect(zoom).toHaveTextContent('125%');
  });

  it('opens the print window from a Print link, once there is something to print', async () => {
    mockSearch = 'print=1';
    answerWith(reportsAnswers(NOW));
    renderWithClient(<ReportDocument reportId={FOLLOW_UP_ID} />);

    expect(window.print).not.toHaveBeenCalled();
    await screen.findByRole('heading', { level: 1, name: 'Your consultation report' });
    expect(window.print).toHaveBeenCalledTimes(1);
  });

  it('says when it is not there, or could not load', async () => {
    answerWith({ '/reports': { reports: [] } });
    const { unmount } = renderWithClient(<ReportDocument reportId="gone" />);
    expect(await screen.findByText("We couldn't find this report")).toBeVisible();
    unmount();

    failing(reportsAnswers(NOW), `/reports/${FOLLOW_UP_ID}`);
    renderWithClient(<ReportDocument reportId={FOLLOW_UP_ID} />);
    expect(await screen.findByRole('alert')).toHaveTextContent("We couldn't load your report");
  });
});

describe('AssessmentDocument', () => {
  it('says it is not reviewed yet, and how to change that (RP·03)', async () => {
    answerWith(assessmentOnlyAnswers(NOW));
    renderWithClient(<AssessmentDocument />);

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Your assessment summary' }),
    ).toBeVisible();
    expect(page(1)).toHaveTextContent('Ref RYH-A-1BEE56');
    expect(page(1)).toHaveTextContent('Not yet reviewed by Dr. Dieter');
    expect(within(page(1)).getByRole('row', { name: /Energy crashes/ })).toHaveTextContent(
      'Asked on your call',
    );
    expect(page(2)).toHaveTextContent('Added after your consultation');
    const next = screen.getByRole('region', { name: 'Next step' });
    await waitFor(() => expect(next).toHaveTextContent('30-min video · $149'));
    expect(within(next).getByRole('link', { name: 'Book a consultation' })).toHaveAttribute(
      'href',
      '/book/time?type=fit',
    );
  });

  it('leads to the full report afterwards', async () => {
    answerWith(reportsAnswers(NOW));
    renderWithClient(<AssessmentDocument />);

    expect(await screen.findByRole('link', { name: 'Open it' })).toHaveAttribute(
      'href',
      `/reports/${FIRST_REPORT_ID}/pdf`,
    );
    expect(page(1)).not.toHaveTextContent('Not yet reviewed');
  });

  it('covers no assessment and a failed load', async () => {
    answerWith({ '/reports': { reports: [] } });
    const { unmount } = renderWithClient(<AssessmentDocument />);
    expect(await screen.findByText('You have no assessment yet')).toBeVisible();
    unmount();

    failing(assessmentOnlyAnswers(NOW), '/assessments/latest');
    renderWithClient(<AssessmentDocument />);
    expect(await screen.findByRole('alert')).toBeVisible();
  });
});
