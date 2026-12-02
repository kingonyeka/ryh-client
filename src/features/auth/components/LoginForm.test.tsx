import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { LoginForm } from './LoginForm';

function emailField() {
  return screen.getByLabelText('Email address');
}

function passwordField() {
  return screen.getByLabelText('Password', { exact: true });
}

describe('LoginForm', () => {
  it('asks for both fields on an empty submit and focuses the email', async () => {
    const user = userEvent.setup();
    render(<LoginForm />);

    await user.click(screen.getByRole('button', { name: 'Log in' }));

    expect(emailField()).toHaveAccessibleDescription('Enter your email address.');
    expect(passwordField()).toHaveAccessibleDescription('Enter your password.');
    expect(emailField()).toHaveFocus();
  });

  it('explains an invalid email and focuses the password when only it is missing', async () => {
    const user = userEvent.setup();
    render(<LoginForm />);

    await user.type(emailField(), 'test@');
    await user.click(screen.getByRole('button', { name: 'Log in' }));
    expect(emailField()).toHaveAccessibleDescription(
      'Enter a valid email address, like name@example.com.',
    );

    await user.clear(emailField());
    await user.type(emailField(), 'test@example.com');
    expect(emailField()).not.toHaveAttribute('aria-invalid');
    await user.click(screen.getByRole('button', { name: 'Log in' }));
    expect(passwordField()).toHaveFocus();
  });

  it('accepts a valid email and password without showing errors', async () => {
    const user = userEvent.setup();
    render(<LoginForm />);

    await user.type(emailField(), 'test@example.com');
    await user.type(passwordField(), 'Password12');
    await user.keyboard('{Enter}');

    expect(emailField()).not.toHaveAttribute('aria-invalid');
    expect(passwordField()).not.toHaveAttribute('aria-invalid');
  });

  it('checks only the email for a sign-in link and drops any password error', async () => {
    const user = userEvent.setup();
    render(<LoginForm />);
    const sendLink = screen.getByRole('button', { name: 'Email me a sign-in link' });

    await user.click(screen.getByRole('button', { name: 'Log in' }));
    await user.click(sendLink);
    expect(emailField()).toHaveAccessibleDescription('Enter your email address.');
    expect(passwordField()).not.toHaveAttribute('aria-invalid');
    expect(emailField()).toHaveFocus();

    await user.type(emailField(), 'test@example.com');
    await user.click(sendLink);
    expect(emailField()).not.toHaveAttribute('aria-invalid');
  });

  it('keeps the user logged in by default and lets them opt out', async () => {
    const user = userEvent.setup();
    render(<LoginForm />);
    const rememberMe = screen.getByRole('checkbox', { name: 'Keep me logged in' });

    expect(rememberMe).toBeChecked();
    await user.click(rememberMe);
    expect(rememberMe).not.toBeChecked();
  });

  it('links to the forgot password page', () => {
    render(<LoginForm />);

    expect(screen.getByRole('link', { name: 'Forgot password?' })).toHaveAttribute(
      'href',
      '/forgot-password',
    );
  });
});
