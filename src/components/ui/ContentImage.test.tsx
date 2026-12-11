import { fireEvent, render, screen, waitFor } from '@testing-library/react';

import { ContentImage } from './ContentImage';

const PHOTO = {
  src: '/photo.jpg',
  width: 800,
  height: 600,
  blurDataURL: 'data:image/png;base64,AA',
};

describe('ContentImage', () => {
  it('shows a shimmering skeleton over its area until the image has loaded', async () => {
    const onLoad = jest.fn();
    const { container } = render(
      <div className="relative">
        <ContentImage src="/cut-out.webp" alt="A box" fill sizes="10rem" onLoad={onLoad} />
      </div>,
    );

    const image = screen.getByRole('img', { name: 'A box' });
    expect(image).toHaveAttribute('data-loading');
    expect(image).toHaveClass('opacity-0');
    expect(container.querySelector('[aria-hidden="true"]')).toHaveClass(
      'shimmer',
      'absolute',
      'inset-0',
    );

    fireEvent.load(image);

    await waitFor(() => expect(image).not.toHaveAttribute('data-loading'));
    expect(image).not.toHaveClass('opacity-0');
    expect(container.querySelector('[aria-hidden="true"]')).toBeNull();
    expect(onLoad).toHaveBeenCalled();
  });

  it('skips the skeleton for an image the browser already has', () => {
    const complete = jest
      .spyOn(HTMLImageElement.prototype, 'complete', 'get')
      .mockReturnValue(true);
    const width = jest
      .spyOn(HTMLImageElement.prototype, 'naturalWidth', 'get')
      .mockReturnValue(400);

    render(<ContentImage src="/cut-out.webp" alt="A box" fill sizes="10rem" />);

    expect(screen.getByRole('img', { name: 'A box' })).not.toHaveAttribute('data-loading');
    complete.mockRestore();
    width.mockRestore();
  });

  it('uses the blurred preview for photos that have one', () => {
    render(<ContentImage src={PHOTO} alt="A photo" sizes="10rem" />);

    const image = screen.getByRole('img', { name: 'A photo' });
    expect(image).not.toHaveAttribute('data-loading');
    // next/image paints the blur as the image's background (jsdom drops the data URL itself).
    expect(image).toHaveStyle({ backgroundSize: 'cover' });
  });
});
