import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { todayIn } from '@/features/booking';
import type { ReportPlanItem } from '@/features/reports';
import { api, ApiError } from '@/lib/api-client';
import { getCurrentAccount } from '@/lib/auth';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import { NEXT_VISIT, untilFor } from '../schedule';
import { makePlanItem } from '../test-data';
import { PlanItemAction } from './PlanItemAction';

const mockPush = jest.fn();

jest.mock('next/navigation', () => ({ useRouter: () => ({ push: mockPush }) }));
jest.mock('@/lib/auth', () => ({
  ...jest.requireActual('@/lib/auth'),
  getCurrentAccount: jest.fn(),
}));
jest.mock('@/lib/api-client', () => ({
  ...jest.requireActual('@/lib/api-client'),
  api: jest.fn(),
}));

const mockApi = jest.mocked(api);
const ZONE = TEST_ACCOUNT.timeZone ?? 'America/New_York';

const ITEM: ReportPlanItem = {
  id: '2',
  area: 'sleep',
  title: 'Lights out by 10:30 PM',
  detail: 'Short sleep was driving your evening cravings.',
  suggestedWeeks: 2,
  inPlan: null,
};

function open(item: ReportPlanItem = ITEM, nextVisitAt?: string) {
  renderWithClient(
    <PlanItemAction
      reportId="rep-1"
      item={item}
      source="Recommended by Dr. Dieter · Fit Consultation"
      nextVisitAt={nextVisitAt}
    />,
  );
}

const dialog = () => screen.findByRole('dialog', { name: 'Add to your plan' });
const added = (path: string) =>
  mockApi.mock.calls.find(([called, options]) => called === path && options?.method === 'POST');

describe('PlanItemAction (C·A1–A3)', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    jest.mocked(getCurrentAccount).mockResolvedValue(TEST_ACCOUNT);
    mockApi.mockImplementation(async (path, options) => {
      if (path === '/plan/items' && options?.method === 'POST') {
        const body = options.body as { days: number[]; remindAt: string | null };
        return makePlanItem({ id: 'plan-9', planItemId: 'plan-9', ...body });
      }
      return undefined;
    });
  });

  it('adds a recommendation with the suggested schedule, then offers View my plan and Undo', async () => {
    const user = userEvent.setup();
    open();

    await user.click(screen.getByRole('button', { name: /^Add to my plan/ }));
    const form = await dialog();
    expect(within(form).getByText('Recommended by Dr. Dieter · Fit Consultation')).toBeVisible();
    expect(within(form).getByRole('radio', { name: 'Every day' })).toBeChecked();
    expect(within(form).getByRole('radio', { name: '2 weeks · suggested' })).toBeChecked();
    expect(
      within(form).queryByRole('radio', { name: 'Until my next visit' }),
    ).not.toBeInTheDocument();
    expect(within(form).getByRole('combobox', { name: 'Remind me at' })).toHaveValue('07:00');
    expect(
      within(form).getByText('A daily to-do appears in Today on your Home screen.'),
    ).toBeVisible();

    await user.click(within(form).getByRole('button', { name: 'Add to my plan' }));

    const [, options] = added('/plan/items') ?? [];
    expect(options).toMatchObject({
      method: 'POST',
      body: {
        reportId: 'rep-1',
        itemId: '2',
        days: [1, 2, 3, 4, 5, 6, 7],
        remindAt: '07:00',
        until: untilFor('2', todayIn(ZONE)),
        timeZone: ZONE,
      },
    });
    expect(options?.idempotencyKey).toEqual(expect.any(String));

    expect(await screen.findByText('Added to your plan')).toBeVisible();
    expect(
      screen.getByText('You’ll see it in Today on Home, with a reminder at 7:00 AM.'),
    ).toBeVisible();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Undo' }));
    await waitFor(() =>
      expect(mockApi).toHaveBeenCalledWith('/plan/items/plan-9', { method: 'DELETE' }),
    );
  });

  it('goes to Home’s Today list from the toast', async () => {
    const user = userEvent.setup();
    open();
    await user.click(screen.getByRole('button', { name: /^Add to my plan/ }));
    await user.click(within(await dialog()).getByRole('button', { name: 'Add to my plan' }));
    await user.click(await screen.findByRole('button', { name: 'View my plan' }));
    expect(mockPush).toHaveBeenCalledWith('/home#today');
  });

  it('takes picked days, another length, no reminder, or until the next visit', async () => {
    const user = userEvent.setup();
    open(ITEM, '2027-01-14T15:30:00.000Z');
    await user.click(screen.getByRole('button', { name: /^Add to my plan/ }));
    const form = await dialog();

    await user.click(within(form).getByRole('radio', { name: 'Pick days' }));
    await user.click(within(form).getByRole('button', { name: 'Add to my plan' }));
    expect(within(form).getByRole('alert')).toHaveTextContent('Pick at least one day.');
    expect(added('/plan/items')).toBeUndefined();

    await user.click(within(form).getByRole('checkbox', { name: 'Friday' }));
    await user.click(within(form).getByRole('checkbox', { name: 'Tuesday' }));
    expect(within(form).getByText(/on Tuesday and Friday\.$/)).toBeVisible();
    await user.selectOptions(within(form).getByRole('combobox', { name: 'Remind me at' }), '');
    expect(within(form).getByText('No reminder: you’ll find it on Home.')).toBeVisible();
    await user.click(within(form).getByRole('radio', { name: 'Until my next visit' }));
    await user.click(within(form).getByRole('button', { name: 'Add to my plan' }));

    expect(added('/plan/items')?.[1]?.body).toMatchObject({
      days: [2, 5],
      remindAt: null,
      until: NEXT_VISIT,
    });
    expect(await screen.findByText('You’ll see it in Today on Home.')).toBeVisible();
  });

  it('says when the end date has passed, and keeps the dialog open', async () => {
    const user = userEvent.setup();
    mockApi.mockRejectedValue(new ApiError(400, { code: 'until_in_past' }));
    open();
    await user.click(screen.getByRole('button', { name: /^Add to my plan/ }));
    const form = await dialog();
    await user.click(within(form).getByRole('radio', { name: '4 weeks' }));
    await user.click(within(form).getByRole('button', { name: 'Add to my plan' }));
    expect(await within(form).findByText(/That end date has already passed/)).toBeVisible();

    mockApi.mockRejectedValue(new ApiError(503, { code: 'unavailable' }));
    await user.click(within(form).getByRole('button', { name: 'Add to my plan' }));
    expect(await within(form).findByText(/check your connection/)).toBeVisible();
    await user.click(within(form).getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('shows what’s in the plan, and changes or removes it', async () => {
    const user = userEvent.setup();
    const inPlan = makePlanItem({ days: [1, 2, 3, 4, 5], until: '2027-01-21' });
    open({ ...ITEM, inPlan });

    expect(screen.getByText('In your plan')).toBeVisible();
    expect(screen.getByText(/Weekdays · 7:00 AM · until Thu 21 Jan/)).toBeVisible();

    await user.click(screen.getByRole('button', { name: /^Change/ }));
    let form = await dialog();
    expect(within(form).getByRole('radio', { name: 'Weekdays' })).toBeChecked();
    expect(within(form).getByRole('radio', { name: '4 weeks' })).toBeChecked();
    await user.click(within(form).getByRole('button', { name: 'Save changes' }));
    expect(await screen.findByText('Plan updated')).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Undo' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^Change/ }));
    form = await dialog();
    await user.click(within(form).getByRole('button', { name: 'Remove from my plan' }));
    expect(await screen.findByText('Removed from your plan')).toBeVisible();
    expect(mockApi).toHaveBeenCalledWith('/plan/items/plan-1', { method: 'DELETE' });
  });

  it('offers nothing for a recommendation without an id', () => {
    const { id: _id, ...withoutId } = ITEM;
    open(withoutId);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
