import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { getCurrentAccount } from '@/lib/auth';
import { renderWithClient } from '@/test/render';

import { getPlatformStatus } from '../api';
import { makeStatus } from '../test-data';
import { MaintenanceGate } from './MaintenanceGate';

let mockPathname = '/';
jest.mock('next/navigation', () => ({ usePathname: () => mockPathname }));
jest.mock('@/lib/auth', () => ({
  ...jest.requireActual('@/lib/auth'),
  getCurrentAccount: jest.fn(),
}));
jest.mock('../api', () => ({ getPlatformStatus: jest.fn() }));

const MAINTENANCE = makeStatus({
  maintenance: {
    enabled: true,
    message: 'Moving to a faster server.',
    endsAt: '2026-12-20T18:00:00.000Z',
  },
});

const renderGate = () =>
  renderWithClient(
    <MaintenanceGate>
      <h1>The page</h1>
    </MaintenanceGate>,
  );

describe('MaintenanceGate', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    mockPathname = '/';
    jest.mocked(getCurrentAccount).mockResolvedValue(null);
  });

  it('shows the page while maintenance is off', async () => {
    jest.mocked(getPlatformStatus).mockResolvedValue(makeStatus());
    renderGate();

    expect(screen.getByRole('heading', { name: 'The page' })).toBeVisible();
    await waitFor(() => expect(getPlatformStatus).toHaveBeenCalled());
    expect(screen.getByRole('heading', { name: 'The page' })).toBeVisible();
  });

  it("says we'll be right back, with the message and time, and checks again", async () => {
    const user = userEvent.setup();
    jest.mocked(getPlatformStatus).mockResolvedValue(MAINTENANCE);
    renderGate();

    expect(await screen.findByRole('heading', { name: "We'll be right back" })).toBeVisible();
    expect(screen.queryByRole('heading', { name: 'The page' })).not.toBeInTheDocument();
    expect(screen.getByText('Moving to a faster server.')).toBeVisible();
    expect(screen.getByText(/^Expected back Sun 20 Dec · 6:00 PM/)).toBeVisible();

    jest.mocked(getPlatformStatus).mockResolvedValue(makeStatus());
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('heading', { name: 'The page' })).toBeVisible();
  });

  it('uses its own words when the admin app wrote none', async () => {
    jest
      .mocked(getPlatformStatus)
      .mockResolvedValue(
        makeStatus({ maintenance: { enabled: true, message: null, endsAt: null } }),
      );
    renderGate();

    expect(
      await screen.findByText("We're making some improvements. Please check back soon."),
    ).toBeVisible();
    expect(screen.queryByText(/Expected back/)).not.toBeInTheDocument();
  });

  it('keeps the design system preview open', async () => {
    mockPathname = '/design-system';
    jest.mocked(getPlatformStatus).mockResolvedValue(MAINTENANCE);
    renderGate();

    await waitFor(() => expect(getPlatformStatus).toHaveBeenCalled());
    expect(screen.getByRole('heading', { name: 'The page' })).toBeVisible();
  });
});
