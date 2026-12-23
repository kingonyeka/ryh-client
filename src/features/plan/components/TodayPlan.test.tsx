import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { api, ApiError } from '@/lib/api-client';
import { renderWithClient } from '@/test/render';

import { makePlan, makePlanTodo } from '../test-data';
import { TodayPlanCard } from './TodayPlan';

jest.mock('@/lib/api-client', () => ({
  ...jest.requireActual('@/lib/api-client'),
  api: jest.fn(),
}));

const mockApi = jest.mocked(api);

describe('TodayPlanCard (Home)', () => {
  beforeEach(() => jest.resetAllMocks());

  it('ticks a to-do at once and saves it', async () => {
    const user = userEvent.setup();
    let plan = makePlan([
      makePlanTodo(),
      makePlanTodo({ planItemId: 'plan-2', title: 'Walk', remindAt: null, done: true }),
    ]);
    mockApi.mockImplementation(async (path, options) => {
      if (options?.method === 'POST') {
        plan = {
          ...plan,
          today: plan.today.map((todo) =>
            todo.planItemId === 'plan-1' ? { ...todo, done: true } : todo,
          ),
        };
        return { planItemId: 'plan-1', date: '2026-12-24', done: true };
      }
      return plan;
    });
    renderWithClient(<TodayPlanCard />);

    expect(await screen.findByRole('heading', { name: 'Today' })).toBeVisible();
    expect(screen.getByText('1 of 2 done')).toBeVisible();
    expect(screen.getByText('Your plan · 7:00 AM')).toBeVisible();
    expect(screen.getByRole('checkbox', { name: /Walk/ })).toBeChecked();

    await user.click(screen.getByRole('checkbox', { name: /Lights out/ }));
    expect(screen.getByRole('checkbox', { name: /Lights out/ })).toBeChecked();
    expect(mockApi).toHaveBeenCalledWith('/plan/items/plan-1/done', {
      method: 'POST',
      body: { date: '2026-12-24', done: true },
    });
    expect(await screen.findByText('2 of 2 done')).toBeVisible();
  });

  it('puts the tick back and says so when it doesn’t save', async () => {
    const user = userEvent.setup();
    mockApi.mockImplementation(async (_path, options) => {
      if (options?.method === 'POST') throw new ApiError(503, { code: 'unavailable' });
      return makePlan();
    });
    renderWithClient(<TodayPlanCard />);

    await user.click(await screen.findByRole('checkbox', { name: /Lights out/ }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/That tick didn.t save/);
    await waitFor(() =>
      expect(screen.getByRole('checkbox', { name: /Lights out/ })).not.toBeChecked(),
    );
  });

  it('shows nothing without to-dos today, or when the plan can’t load', async () => {
    mockApi.mockResolvedValue(makePlan([]));
    const { unmount } = renderWithClient(<TodayPlanCard />);
    await waitFor(() => expect(mockApi).toHaveBeenCalledWith('/plan'));
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
    unmount();

    mockApi.mockRejectedValue(new ApiError(503, { code: 'unavailable' }));
    renderWithClient(<TodayPlanCard />);
    await waitFor(() => expect(mockApi).toHaveBeenCalledTimes(2));
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
  });

  it('scrolls itself into view when “View my plan” brought the member here', async () => {
    const scroll = jest.fn();
    Element.prototype.scrollIntoView = scroll;
    window.history.replaceState(null, '', '#today');
    mockApi.mockResolvedValue(makePlan());
    renderWithClient(<TodayPlanCard />);
    await screen.findByRole('heading', { name: 'Today' });
    await waitFor(() => expect(scroll).toHaveBeenCalledWith({ block: 'start' }));
    window.history.replaceState(null, '', '#');
  });
});
