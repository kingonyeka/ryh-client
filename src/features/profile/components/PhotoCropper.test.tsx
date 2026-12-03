import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { loadImage } from '../crop-photo';
import { usePhotoCrop } from '../hooks/usePhotoCrop';
import { PhotoCropper } from './PhotoCropper';

jest.mock('../crop-photo', () => ({
  ...jest.requireActual('../crop-photo'),
  loadImage: jest.fn(),
}));

const mockLoadImage = jest.mocked(loadImage);

// 1200×600 in the 160px circle is drawn 320×160: at zoom 1 it can move 80px sideways, not at all
// up or down; at zoom 2 it can move 240px sideways and 80px up or down.
const WIDE_PHOTO = { naturalWidth: 1200, naturalHeight: 600 } as HTMLImageElement;

function Harness({ src }: { src: string }) {
  return <PhotoCropper src={src} cropState={usePhotoCrop(src)} />;
}

async function renderCropper(src = 'blob:photo-1') {
  const view = render(<Harness src={src} />);
  const photo = await screen.findByRole('presentation', { hidden: true });
  return { ...view, photo, area: screen.getByRole('group', { name: 'Photo position' }) };
}

function placement(photo: HTMLElement) {
  return photo.style.transform.replace('translate(-50%, -50%) ', '');
}

function drag(area: HTMLElement, to: { clientX: number; clientY: number }) {
  fireEvent.pointerDown(area, { pointerId: 1, clientX: 0, clientY: 0 });
  fireEvent.pointerMove(area, { pointerId: 1, ...to });
  fireEvent.pointerUp(area, { pointerId: 1 });
}

describe('PhotoCropper', () => {
  beforeEach(() => {
    mockLoadImage.mockReset().mockResolvedValue(WIDE_PHOTO);
    HTMLElement.prototype.setPointerCapture = jest.fn();
  });

  it('shows the photo centred, its short side filling the circle', async () => {
    const { photo } = await renderCropper();

    expect(photo).toHaveAttribute('src', 'blob:photo-1');
    expect(photo.style.width).toBe('320px');
    expect(photo.style.height).toBe('160px');
    expect(placement(photo)).toBe('translate(0px, 0px) scale(1)');
    expect(screen.getByRole('slider', { name: 'Zoom' })).toHaveValue('1');
    expect(screen.getByText('Drag to reposition. Use the slider to zoom.')).toBeVisible();
  });

  it('moves with a drag, but never far enough to uncover the circle', async () => {
    const { photo, area } = await renderCropper();

    drag(area, { clientX: 30, clientY: 50 });
    expect(placement(photo)).toBe('translate(30px, 0px) scale(1)');
    expect(area.setPointerCapture).toHaveBeenCalledWith(1);

    drag(area, { clientX: 500, clientY: 0 });
    expect(placement(photo)).toBe('translate(80px, 0px) scale(1)');

    // Moving without pressing first does nothing.
    fireEvent.pointerMove(area, { pointerId: 1, clientX: -40, clientY: 0 });
    expect(placement(photo)).toBe('translate(80px, 0px) scale(1)');
  });

  it('zooms with the slider and keeps the photo in the same relative place', async () => {
    const { photo, area } = await renderCropper();
    drag(area, { clientX: -500, clientY: 0 });

    fireEvent.change(screen.getByRole('slider', { name: 'Zoom' }), { target: { value: '2' } });

    expect(placement(photo)).toBe('translate(-240px, 0px) scale(2)');
  });

  it('moves 8px per arrow key from the keyboard', async () => {
    const user = userEvent.setup();
    const { photo } = await renderCropper();
    fireEvent.change(screen.getByRole('slider', { name: 'Zoom' }), { target: { value: '2' } });

    await user.tab();
    expect(screen.getByRole('group', { name: 'Photo position' })).toHaveFocus();
    await user.keyboard('{ArrowRight}{ArrowRight}{ArrowUp}{ArrowLeft}{Enter}');

    expect(placement(photo)).toBe('translate(8px, -8px) scale(2)');
  });

  it('starts centred again for a new photo', async () => {
    const { area, rerender } = await renderCropper();
    drag(area, { clientX: 20, clientY: 0 });

    rerender(<Harness src="blob:photo-2" />);

    const photo = await screen.findByRole('presentation', { hidden: true });
    expect(photo).toHaveAttribute('src', 'blob:photo-2');
    expect(placement(photo)).toBe('translate(0px, 0px) scale(1)');
  });

  it("can't be dragged before the photo has loaded", async () => {
    let finishLoading: (image: HTMLImageElement) => void = () => {};
    mockLoadImage.mockReturnValue(new Promise((resolve) => (finishLoading = resolve)));
    render(<Harness src="blob:photo-1" />);
    const area = screen.getByRole('group', { name: 'Photo position' });

    drag(area, { clientX: 30, clientY: 0 });
    await act(async () => finishLoading(WIDE_PHOTO));

    const photo = screen.getByRole('presentation', { hidden: true });
    expect(placement(photo)).toBe('translate(0px, 0px) scale(1)');
  });

  it('follows the circle when it is drawn bigger (large screens scale the UI)', async () => {
    const original = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'clientWidth');
    let resize: () => void = () => {};
    let circleWidth = 160;
    Object.defineProperty(HTMLElement.prototype, 'clientWidth', {
      configurable: true,
      get(this: HTMLElement) {
        return this.getAttribute('aria-label') === 'Photo position' ? circleWidth : 0;
      },
    });
    const disconnect = jest.fn();
    globalThis.ResizeObserver = class {
      constructor(callback: () => void) {
        resize = callback;
      }
      observe() {}
      unobserve() {}
      disconnect = disconnect;
    } as unknown as typeof ResizeObserver;

    try {
      const { photo, area, unmount } = await renderCropper();
      expect(photo.style.width).toBe('320px');

      // 1.5× root font size: the 160px circle becomes 240px.
      circleWidth = 240;
      act(() => resize());
      expect(photo.style.width).toBe('480px');
      drag(area, { clientX: 500, clientY: 0 });
      expect(placement(photo)).toBe('translate(120px, 0px) scale(1)');

      unmount();
      expect(disconnect).toHaveBeenCalled();
    } finally {
      if (original) Object.defineProperty(HTMLElement.prototype, 'clientWidth', original);
      // @ts-expect-error -- jsdom has no ResizeObserver; put it back as it was.
      delete globalThis.ResizeObserver;
    }
  });
});
