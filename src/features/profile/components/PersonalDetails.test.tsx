import { render, screen } from '@testing-library/react';

import { TEST_ACCOUNT } from '@/test/account';

import { PersonalDetails } from './PersonalDetails';

describe('PersonalDetails', () => {
  it('shows the name and masked contact details, with "Change" only for email and mobile', () => {
    render(<PersonalDetails account={TEST_ACCOUNT} />);

    expect(screen.getByRole('heading', { name: 'Personal details' })).toBeVisible();
    expect(screen.getByRole('group', { name: 'First name' })).toHaveTextContent(/^First nameJane$/);
    expect(screen.getByRole('group', { name: 'Last name' })).toHaveTextContent(/^Last nameTest$/);
    expect(screen.getByRole('group', { name: 'Email' })).toHaveTextContent(
      't•••@example.com Verified',
    );
    expect(screen.getByRole('group', { name: 'Mobile phone' })).toHaveTextContent(
      '+1 (•••) •••-2290 Verified',
    );
    expect(screen.queryByRole('textbox')).toBeNull();
    expect(screen.getByRole('button', { name: 'Change email' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Change mobile number' })).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Save changes' })).toBeNull();
    expect(screen.getByText('Only you and your care team can see this.')).toBeVisible();
  });

  it('shows an unverified email without "Verified" and a missing mobile as not added', () => {
    render(
      <PersonalDetails
        account={{ ...TEST_ACCOUNT, emailVerified: false, phone: null, phoneVerified: false }}
      />,
    );

    expect(screen.getByRole('group', { name: 'Email' })).toHaveTextContent(
      /^EmailChange emailt•••@example\.com$/,
    );
    expect(screen.getByRole('group', { name: 'Mobile phone' })).toHaveTextContent('Not added');
    expect(screen.getByRole('button', { name: 'Add mobile number' })).toBeVisible();
  });
});
