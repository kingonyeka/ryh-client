import { cropPhoto, cropRegion, PHOTO_SIZE_PX, PhotoReadError } from './crop-photo';

type FakeImageResult = 'load' | 'error';

let imageResult: FakeImageResult = 'load';
let imageSize = { width: 800, height: 600 };

// jsdom doesn't decode images: this stands in for the browser's Image.
class FakeImage {
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;
  naturalWidth = imageSize.width;
  naturalHeight = imageSize.height;
  set src(_url: string) {
    queueMicrotask(() => (imageResult === 'load' ? this.onload?.() : this.onerror?.()));
  }
}

const drawImage = jest.fn();
let exported: Blob | null = new Blob(['jpeg'], { type: 'image/jpeg' });
let context: { drawImage: jest.Mock } | null = { drawImage };

describe('cropRegion', () => {
  it('takes the whole short side, centred, at zoom 1', () => {
    expect(cropRegion(800, 600, { zoom: 1, x: 0, y: 0 })).toEqual({ left: 100, top: 0, side: 600 });
  });

  it('takes a smaller square when zoomed, moved towards the edge the photo was dragged from', () => {
    // Zoom 2: a 300px square. x = 1 (dragged right) shows the left edge; y = -1 the bottom.
    expect(cropRegion(800, 600, { zoom: 2, x: 1, y: -1 })).toEqual({
      left: 0,
      top: 300,
      side: 300,
    });
    expect(cropRegion(800, 600, { zoom: 2, x: -1, y: 0.5 })).toEqual({
      left: 500,
      top: 75,
      side: 300,
    });
  });
});

describe('cropPhoto', () => {
  const originalImage = globalThis.Image;

  beforeEach(() => {
    imageResult = 'load';
    imageSize = { width: 800, height: 600 };
    exported = new Blob(['jpeg'], { type: 'image/jpeg' });
    context = { drawImage };
    drawImage.mockReset();
    globalThis.Image = FakeImage as unknown as typeof Image;
    URL.createObjectURL = jest.fn(() => 'blob:photo');
    URL.revokeObjectURL = jest.fn();
    jest
      .spyOn(HTMLCanvasElement.prototype, 'getContext')
      .mockImplementation(() => context as unknown as CanvasRenderingContext2D);
    jest
      .spyOn(HTMLCanvasElement.prototype, 'toBlob')
      .mockImplementation((callback, type, quality) => {
        expect([type, quality]).toEqual(['image/jpeg', 0.9]);
        callback(exported);
      });
  });

  afterEach(() => {
    globalThis.Image = originalImage;
    jest.restoreAllMocks();
  });

  it('draws the centre square at 512×512 and returns a JPEG', async () => {
    const photo = new Blob(['raw']);

    await expect(cropPhoto(photo)).resolves.toBe(exported);

    // 800×600: the 600px square starts 100px in from the left.
    expect(drawImage).toHaveBeenCalledWith(
      expect.any(FakeImage),
      100,
      0,
      600,
      600,
      0,
      0,
      PHOTO_SIZE_PX,
      PHOTO_SIZE_PX,
    );
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:photo');
  });

  it('draws the square the member chose', async () => {
    await cropPhoto(new Blob(['raw']), { zoom: 2, x: 1, y: 0 });

    expect(drawImage.mock.calls[0]?.slice(1, 9)).toEqual([0, 150, 300, 300, 0, 0, 512, 512]);
  });

  it('crops a tall photo from the middle too', async () => {
    imageSize = { width: 400, height: 1000 };

    await cropPhoto(new Blob(['raw']));

    expect(drawImage.mock.calls[0]?.slice(1, 5)).toEqual([0, 300, 400, 400]);
  });

  it("fails with PhotoReadError when the browser can't decode the file", async () => {
    imageResult = 'error';

    await expect(cropPhoto(new Blob(['heic']))).rejects.toBeInstanceOf(PhotoReadError);
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:photo');
  });

  it('fails with PhotoReadError when the canvas is unavailable or exports nothing', async () => {
    context = null;
    await expect(cropPhoto(new Blob(['raw']))).rejects.toThrow("The photo couldn't be read");

    context = { drawImage };
    exported = null;
    await expect(cropPhoto(new Blob(['raw']))).rejects.toBeInstanceOf(PhotoReadError);
  });
});
