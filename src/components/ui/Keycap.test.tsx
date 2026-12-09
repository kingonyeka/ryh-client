import { render, screen } from '@testing-library/react';

import { Keycap } from './Keycap';

describe('Keycap', () => {
  it('marks up a key', () => {
    render(<Keycap>Enter</Keycap>);

    expect(screen.getByText('Enter').tagName).toBe('KBD');
  });
});
