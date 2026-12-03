import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { ApiError } from '@/lib/api-client';
import { ACCOUNT_QUERY_KEY, type Account } from '@/lib/auth';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import { updateProfile } from '../api';
import { PersonalDetailsForm } from './PersonalDetailsForm';

jest.mock('../api', () => ({ updateProfile: jest.fn() }));

const mockUpdateProfile = jest.mocked(updateProfile);

function renderForm(account: Account = TEST_ACCOUNT) {
  return renderWithClient(<PersonalDetailsForm account={account} />);
}

function saveButton() {
  return screen.getByRole('button', { name: 'Save changes' });
}

describe('PersonalDetailsForm', () => {
  beforeEach(() => mockUpdateProfile.mockReset());

  it('shows the names to edit, masked verified contact details, and nothing to save yet', () => {
    renderForm();

    expect(screen.getByRole('heading', { name: 'Personal details' })).toBeVisible();
    expect(screen.getByLabelText('First name')).toHaveValue('Jane');
    expect(screen.getByLabelText('Last name')).toHaveValue('Test');
    expect(screen.getByRole('group', { name: 'Email' })).toHaveTextContent(
      't•••@example.com Verified',
    );
    expect(screen.getByRole('group', { name: 'Mobile phone' })).toHaveTextContent(
      '+1 (•••) •••-2290 Verified',
    );
    expect(screen.getByText('Only you and your care team can see this.')).toBeVisible();
    expect(saveButton()).toBeDisabled();
  });

  it('can save once a name changes, and not once it is changed back', async () => {
    const user = userEvent.setup();
    renderForm();

    await user.type(screen.getByLabelText('First name'), 'y');
    expect(saveButton()).toBeEnabled();

    await user.type(screen.getByLabelText('First name'), '{Backspace}');
    expect(saveButton()).toBeDisabled();
  });

  it('says what is missing and saves nothing when a name is empty', async () => {
    const user = userEvent.setup();
    renderForm();

    await user.clear(screen.getByLabelText('Last name'));
    await user.click(saveButton());

    expect(screen.getByLabelText('Last name')).toHaveAccessibleDescription('Enter your last name');
    expect(screen.getByLabelText('Last name')).toHaveFocus();
    expect(mockUpdateProfile).not.toHaveBeenCalled();
  });

  it('sends only the changed name, says it is saved and updates the account everywhere', async () => {
    const user = userEvent.setup();
    const saved = { ...TEST_ACCOUNT, lastName: 'Testing', fullName: 'Jane Testing' };
    mockUpdateProfile.mockResolvedValue(saved);
    const { queryClient } = renderForm();

    await user.clear(screen.getByLabelText('Last name'));
    await user.type(screen.getByLabelText('Last name'), '  Testing ');
    await user.click(saveButton());

    expect(mockUpdateProfile.mock.calls[0]?.[0]).toEqual({ lastName: 'Testing' });
    expect(await screen.findByText('Your details are saved')).toBeVisible();
    expect(
      screen.getByText("Dr. Dieter's team will use your new details from now on."),
    ).toBeVisible();
    expect(screen.getByLabelText('Last name')).toHaveValue('Testing');
    expect(queryClient.getQueryData(ACCOUNT_QUERY_KEY)).toEqual(saved);
  });

  it('shows that it is saving while the request runs', async () => {
    const user = userEvent.setup();
    mockUpdateProfile.mockReturnValue(new Promise(() => {}));
    renderForm();

    await user.type(screen.getByLabelText('First name'), 'y');
    await user.click(saveButton());

    expect(saveButton()).toHaveAttribute('aria-busy', 'true');
    expect(saveButton()).toBeDisabled();
  });

  it("puts the API's field messages under the fields", async () => {
    const user = userEvent.setup();
    mockUpdateProfile.mockRejectedValue(
      new ApiError(400, {
        code: 'validation_failed',
        errors: [{ field: 'firstName', message: 'Use letters only' }],
      }),
    );
    renderForm();

    await user.type(screen.getByLabelText('First name'), '1');
    await user.click(saveButton());

    await waitFor(() =>
      expect(screen.getByLabelText('First name')).toHaveAccessibleDescription('Use letters only'),
    );
    expect(screen.getByLabelText('First name')).toHaveFocus();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('explains a failed save, and clears it once the member edits again', async () => {
    const user = userEvent.setup();
    mockUpdateProfile.mockRejectedValue(new TypeError('Failed to fetch'));
    renderForm();

    await user.type(screen.getByLabelText('First name'), 'y');
    await user.click(saveButton());

    expect(await screen.findByRole('alert')).toHaveTextContent("We couldn't save your details");
    await user.type(screen.getByLabelText('First name'), 'y');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('says how long to wait when saving too often', async () => {
    const user = userEvent.setup();
    mockUpdateProfile.mockRejectedValue(
      new ApiError(429, { code: 'rate_limited', retryAfterSeconds: 30 }),
    );
    renderForm();

    await user.type(screen.getByLabelText('First name'), 'y');
    await user.click(saveButton());

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Too many attemptsPlease wait 30 seconds and try again.',
    );
  });

  it('shows an unverified email without "Verified" and a missing mobile as not added', () => {
    renderForm({ ...TEST_ACCOUNT, emailVerified: false, phone: null, phoneVerified: false });

    expect(screen.getByRole('group', { name: 'Email' })).toHaveTextContent(
      /^Emailt•••@example\.com$/,
    );
    expect(screen.getByRole('group', { name: 'Mobile phone' })).toHaveTextContent('Not added');
  });
});
