import { render, screen, within } from '@testing-library/react';

import { Stepper } from './Stepper';

const STEPS = ['Choose', 'Time', 'Details', 'Payment'];

describe('Stepper', () => {
  it('marks earlier steps done, the current one as the step, and numbers the rest', () => {
    render(<Stepper steps={STEPS} currentIndex={1} label="Checkout steps" />);

    const list = screen.getByRole('list', { name: 'Checkout steps' });
    const items = within(list).getAllByRole('listitem');
    expect(items).toHaveLength(4);
    expect(items[0]).toHaveTextContent('Done: Choose');
    expect(items[1]).toHaveAttribute('aria-current', 'step');
    expect(items[1]).toHaveTextContent('2Time');
    expect(items[2]).not.toHaveAttribute('aria-current');
    expect(items[3]).toHaveTextContent('4Payment');
  });

  it('shows every step done once the index passes the last one', () => {
    render(<Stepper steps={STEPS} currentIndex={STEPS.length} />);

    const list = screen.getByRole('list', { name: 'Steps' });
    within(list)
      .getAllByRole('listitem')
      .forEach((item) => expect(item).toHaveTextContent(/^Done: /));
    expect(within(list).queryByRole('listitem', { current: 'step' })).not.toBeInTheDocument();
  });
});
