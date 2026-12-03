import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { PhotoDropzone } from './PhotoDropzone';

const photo = new File(['x'], 'me.png', { type: 'image/png' });

function zone() {
  return screen.getByText('Drop a new photo here, or browse').parentElement!.parentElement!;
}

describe('PhotoDropzone', () => {
  it('opens the file picker from Browse and passes on the chosen file', async () => {
    const user = userEvent.setup();
    const onChoose = jest.fn();
    render(<PhotoDropzone onChoose={onChoose} />);
    const input = screen.getByLabelText<HTMLInputElement>('Choose a photo');
    const openPicker = jest.spyOn(input, 'click');

    await user.click(screen.getByRole('button', { name: 'Browse' }));
    expect(openPicker).toHaveBeenCalled();

    await user.upload(input, photo);
    expect(onChoose).toHaveBeenCalledWith(photo);
    // Cleared, so picking the same file again still counts.
    expect(input.value).toBe('');
  });

  it('ignores a picker closed without a file', () => {
    const onChoose = jest.fn();
    render(<PhotoDropzone onChoose={onChoose} />);

    fireEvent.change(screen.getByLabelText('Choose a photo'), { target: { files: [] } });

    expect(onChoose).not.toHaveBeenCalled();
  });

  it('ignores drops while busy, and drops without a file', () => {
    const onChoose = jest.fn();
    const { rerender } = render(<PhotoDropzone onChoose={onChoose} isDisabled />);

    fireEvent.drop(zone(), { dataTransfer: { files: [photo] } });
    expect(screen.getByRole('button', { name: 'Browse' })).toBeDisabled();

    rerender(<PhotoDropzone onChoose={onChoose} />);
    fireEvent.drop(zone(), { dataTransfer: { files: [] } });

    expect(onChoose).not.toHaveBeenCalled();
  });
});
