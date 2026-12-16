import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { Drawer } from './Drawer';

describe('Drawer', () => {
  it('is a modal named by its title, with its footer, and closes from its button', async () => {
    const user = userEvent.setup();
    const onClose = jest.fn();
    render(
      <Drawer
        isOpen
        onClose={onClose}
        eyebrow="Follow-up"
        title="Cancel your follow-up?"
        footer={<p>Dr. Dieter is told.</p>}
      >
        <p>Free to cancel</p>
      </Drawer>,
    );

    const drawer = screen.getByRole('dialog', { name: 'Cancel your follow-up?' });
    expect(drawer).toHaveTextContent('Follow-up');
    expect(drawer).toHaveTextContent('Free to cancel');
    expect(drawer).toHaveTextContent('Dr. Dieter is told.');

    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(onClose).toHaveBeenCalled();
  });

  it('renders nothing inside while closed', () => {
    render(
      <Drawer isOpen={false} onClose={jest.fn()} title="Closed">
        <p>Hidden</p>
      </Drawer>,
    );
    expect(screen.queryByText('Hidden')).not.toBeInTheDocument();
  });
});
