import { render, screen } from '@testing-library/react';

import { Alert } from './Alert';

describe('Alert', () => {
  it('announces errors as an alert with title and body', () => {
    render(
      <Alert tone="error" title="That code is invalid or has expired">
        Try again or request a new registration code.
      </Alert>,
    );

    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent('That code is invalid or has expired');
    expect(alert).toHaveTextContent('Try again or request a new registration code.');
  });

  it('announces success politely as a status', () => {
    render(<Alert tone="success" title="New code sent" />);

    expect(screen.getByRole('status')).toHaveTextContent('New code sent');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it.each(['info', 'warning'] as const)('announces %s politely as a status', (tone) => {
    render(
      <Alert tone={tone} title="Your code expires soon">
        Request a new code if you need more time.
      </Alert>,
    );

    expect(screen.getByRole('status')).toHaveTextContent(
      'Your code expires soonRequest a new code if you need more time.',
    );
  });
});
