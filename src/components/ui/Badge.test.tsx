import { render, screen } from '@testing-library/react';

import { Badge } from './Badge';

describe('Badge', () => {
  it('shows its label', () => {
    render(<Badge className="ml-2">Required</Badge>);
    expect(screen.getByText('Required')).toHaveClass('bg-surface', 'text-muted', 'ml-2');
  });

  it.each([
    ['subtle', 'bg-slate-100'],
    ['success', 'bg-success-subtle'],
    ['error', 'bg-error-subtle'],
  ] as const)('has a %s tone', (tone, background) => {
    render(<Badge tone={tone}>Status</Badge>);
    expect(screen.getByText('Status')).toHaveClass(background);
  });
});
