import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';

import { Dialog } from './Dialog';

function Example() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setIsOpen(true)}>
        Open
      </button>
      <Dialog isOpen={isOpen} onClose={() => setIsOpen(false)} labelledBy="title">
        <div>
          <h2 id="title">Update your profile photo</h2>
          <button type="button" onClick={() => setIsOpen(false)}>
            Close
          </button>
        </div>
      </Dialog>
    </>
  );
}

function dialog() {
  return screen.getByRole('dialog', { hidden: true });
}

describe('Dialog', () => {
  it('opens as a modal named by its heading, with its content mounted only while open', async () => {
    const user = userEvent.setup();
    render(<Example />);
    expect(dialog()).not.toHaveAttribute('open');
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Open' }));

    expect(screen.getByRole('dialog', { name: 'Update your profile photo' })).toHaveAttribute(
      'open',
    );
  });

  it('closes from its own button', async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.click(screen.getByRole('button', { name: 'Open' }));

    await user.click(screen.getByRole('button', { name: 'Close' }));

    expect(dialog()).not.toHaveAttribute('open');
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
  });

  it('closes when the browser closes it (Esc)', async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.click(screen.getByRole('button', { name: 'Open' }));

    // Esc makes the browser close the dialog and fire "close".
    (dialog() as HTMLDialogElement).close();

    expect(await screen.findByRole('button', { name: 'Open' })).toBeVisible();
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
  });

  it('closes on a click on the backdrop, but not inside the content', async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.click(screen.getByRole('button', { name: 'Open' }));

    await user.click(screen.getByRole('heading'));
    expect(dialog()).toHaveAttribute('open');

    fireEvent.click(dialog());
    expect(dialog()).not.toHaveAttribute('open');
  });
});
