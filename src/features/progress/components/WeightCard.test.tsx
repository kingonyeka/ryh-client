import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { api, ApiError } from '@/lib/api-client';
import { renderWithClient } from '@/test/render';

import { NO_WEIGHT, weightEntries, weightSummary } from '../test-data';
import { WithWeightCard } from './WeightCard';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn(), back: jest.fn() }),
}));
jest.mock('@/lib/api-client', () => ({
  ...jest.requireActual('@/lib/api-client'),
  api: jest.fn(),
}));

const mockApi = jest.mocked(api);
const NOW = new Date(2027, 0, 5, 9, 2);

function answerWith(answers: Record<string, unknown>) {
  mockApi.mockImplementation(async (path) => {
    if (!(path in answers)) throw new ApiError(500, { code: 'internal' });
    return answers[path];
  });
}

function renderCard() {
  return renderWithClient(
    <WithWeightCard isEnabled>
      <p>The course</p>
    </WithWeightCard>,
  );
}

describe('WithWeightCard', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    window.localStorage.clear();
    jest.useFakeTimers({
      now: NOW,
      doNotFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'queueMicrotask'],
    });
  });

  afterEach(() => jest.useRealTimers());

  it("shows the current weight beside Home's card, with a way to log today's (D·01/D·02)", async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    answerWith({
      '/weight': weightSummary(NOW),
      '/weight/entries': { entries: weightEntries(NOW) },
    });
    renderCard();

    expect(screen.getByText('The course')).toBeVisible();
    expect(screen.getByRole('status', { name: 'Loading your weight' })).toBeInTheDocument();
    const card = within(await screen.findByRole('region', { name: 'Current weight' }));
    expect(card.getByRole('link', { name: 'Current weight' })).toHaveAttribute(
      'href',
      '/progress/weight',
    );
    // The number, then this week's bar's label (the bars are hidden from screen readers).
    expect(card.getAllByText('98.6')).toHaveLength(2);
    expect(card.getByText('6.4 kg since you started')).toBeVisible();

    await user.click(card.getByRole('button', { name: "Log today's weight" }));
    expect(await screen.findByRole('dialog', { name: 'Log your weight' })).toBeVisible();
  });

  it('leaves the row to the other card before there is a start weight, or when it fails', async () => {
    answerWith({ '/weight': NO_WEIGHT, '/weight/entries': { entries: [] } });
    const { unmount } = renderCard();
    const loaded = () =>
      waitFor(() =>
        expect(
          screen.queryByRole('status', { name: 'Loading your weight' }),
        ).not.toBeInTheDocument(),
      );
    await loaded();
    expect(screen.getByText('The course')).toBeVisible();
    expect(screen.queryByRole('region', { name: 'Current weight' })).not.toBeInTheDocument();
    unmount();

    answerWith({});
    renderCard();
    await loaded();
    expect(screen.getByText('The course')).toBeVisible();
    expect(screen.queryByRole('region', { name: 'Current weight' })).not.toBeInTheDocument();
  });
});
