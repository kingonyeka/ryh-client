import { screen } from '@testing-library/react';

import { getCurrentAccount } from '@/lib/auth';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import { PriceText } from './PriceText';

let mockZone: string | undefined;

jest.mock('@/hooks/useViewerTimeZone', () => ({ useViewerTimeZone: () => mockZone }));
jest.mock('@/lib/auth', () => ({
  ...jest.requireActual('@/lib/auth'),
  getCurrentAccount: jest.fn(),
}));

const ADDRESS = { line1: '1 Test St', line2: null, city: 'Lagos', region: 'LA', postalCode: '1' };

describe('PriceText', () => {
  beforeEach(() => jest.mocked(getCurrentAccount).mockResolvedValue(null));

  it.each([
    ['Africa/Lagos', 'The ₦75,000 is credited'],
    ['America/New_York', 'The $149 is credited'],
    // Checkout charges these in dollars: there's no local price.
    ['Africa/Accra', 'The $149 is credited'],
    ['Europe/London', 'The $149 is credited'],
    [undefined, 'The $149 is credited'],
  ])('shows visitors in %s their own price', (zone, text) => {
    mockZone = zone;
    renderWithClient(<PriceText text="The {fit} is credited" />);

    expect(screen.getByText(text)).toBeInTheDocument();
  });

  it("goes by a member's address over where they are, as checkout does", async () => {
    mockZone = 'America/New_York';
    jest
      .mocked(getCurrentAccount)
      .mockResolvedValue({ ...TEST_ACCOUNT, address: { ...ADDRESS, country: 'NG' } });
    renderWithClient(<PriceText text="{program}" />);

    expect(await screen.findByText('₦750,000')).toBeInTheDocument();
  });
});
