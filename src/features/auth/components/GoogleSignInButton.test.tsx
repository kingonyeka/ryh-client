import { act, fireEvent, screen } from '@testing-library/react';

import { renderWithClient } from '@/test/render';

import { signInWithGoogle } from '../api';
import { apiError, SESSION } from '../test-data';
import { GoogleSignInButton } from './GoogleSignInButton';

const mockPush = jest.fn();

jest.mock('next/navigation', () => ({ useRouter: () => ({ push: mockPush }) }));
let mockScriptProps: { onError?: () => void } = {};
jest.mock('next/script', () => ({
  __esModule: true,
  default: (props: { onError?: () => void }) => {
    mockScriptProps = props;
    return null;
  },
}));
jest.mock('../api', () => ({ signInWithGoogle: jest.fn() }));

const mockSignIn = jest.mocked(signInWithGoogle);
const initialize = jest.fn();
const renderButton = jest.fn();

function googleCallback() {
  const options = initialize.mock.calls[0]?.[0] as {
    callback: (r: { credential: string }) => void;
  };
  return options.callback;
}

function renderButtonFor(verb: 'Sign up' | 'Continue' = 'Continue') {
  return renderWithClient(<GoogleSignInButton clientId="client-123" verb={verb} />);
}

describe('GoogleSignInButton', () => {
  beforeEach(() => {
    mockPush.mockReset();
    mockSignIn.mockReset();
    initialize.mockReset();
    renderButton.mockReset();
    window.google = { accounts: { id: { initialize, renderButton } } };
  });

  afterEach(() => {
    delete window.google;
  });

  it('shows Google’s own button with wording for the screen', () => {
    renderButtonFor('Sign up');

    expect(initialize).toHaveBeenCalledWith(
      expect.objectContaining({ client_id: 'client-123', context: 'signup', ux_mode: 'popup' }),
    );
    expect(renderButton).toHaveBeenCalledWith(
      expect.any(HTMLElement),
      expect.objectContaining({ text: 'signup_with', theme: 'outline' }),
    );
  });

  it('sends Google’s token and welcomes a returning member home', async () => {
    mockSignIn.mockResolvedValue({ ...SESSION, isNewUser: false });
    renderButtonFor();

    await act(async () => googleCallback()({ credential: 'google-id-token' }));

    expect(mockSignIn).toHaveBeenCalledWith(
      { idToken: 'google-id-token', rememberMe: false },
      expect.anything(),
    );
    expect(mockPush).toHaveBeenCalledWith('/home');
    expect(await screen.findByText(/Welcome back/)).toBeVisible();
  });

  it('welcomes a brand-new member', async () => {
    mockSignIn.mockResolvedValue({ ...SESSION, isNewUser: true });
    renderButtonFor('Sign up');

    await act(async () => googleCallback()({ credential: 'google-id-token' }));

    expect(await screen.findByText(/Welcome to Reclaim/)).toBeVisible();
    expect(mockPush).toHaveBeenCalledWith('/home');
  });

  it('explains a failure in plain words and keeps the button', async () => {
    mockSignIn.mockRejectedValue(apiError(503, 'provider_unavailable'));
    renderButtonFor();

    await act(async () => googleCallback()({ credential: 'google-id-token' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('We couldn’t reach Google');
    expect(mockPush).not.toHaveBeenCalled();
  });

  it('says Google isn’t available when the server has it switched off', async () => {
    mockSignIn.mockRejectedValue(apiError(503, 'provider_not_configured'));
    renderButtonFor();

    await act(async () => googleCallback()({ credential: 'google-id-token' }));

    expect(await screen.findByText('Google sign-in isn’t available yet')).toBeVisible();
  });

  it('shimmers in the button’s place until Google has drawn it', async () => {
    renderButton.mockImplementation((slot: HTMLElement) => {
      slot.append(document.createElement('iframe'));
    });
    const { container } = renderButtonFor();

    expect(screen.getByRole('status', { name: 'Loading Google sign-in' })).toBeInTheDocument();

    await act(async () => {});
    const frame = container.querySelector('iframe');
    if (!frame) throw new Error('Google’s frame was not added');
    fireEvent.load(frame);

    expect(screen.queryByRole('status', { name: 'Loading Google sign-in' })).toBeNull();
  });

  it('suggests email when Google’s script can’t load', () => {
    renderButtonFor();

    act(() => mockScriptProps.onError?.());

    expect(screen.getByText('Google sign-in isn’t available right now')).toBeVisible();
    expect(screen.getByText('Please use your email instead.')).toBeVisible();
  });
});
