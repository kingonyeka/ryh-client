import { render, screen } from '@testing-library/react';

import { Badge } from './Badge';

describe('Badge', () => {
  it('shows its label', () => {
    render(<Badge className="ml-2">Required</Badge>);
    expect(screen.getByText('Required')).toHaveClass('bg-surface', 'text-muted', 'ml-2');
  });
});
