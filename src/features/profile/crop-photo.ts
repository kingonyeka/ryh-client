/** Side of the uploaded square, in pixels (the server stores 512×512). */
export const PHOTO_SIZE_PX = 512;
const JPEG_QUALITY = 0.9;
const JPEG_TYPE = 'image/jpeg';

/** The browser couldn't decode the file (e.g. HEIC outside Safari) or export the crop. */
export class PhotoReadError extends Error {
  constructor() {
    super("The photo couldn't be read");
    this.name = 'PhotoReadError';
  }
}

/**
 * How the photo sits in the circle. `zoom` runs from 1 (the short side fills the circle) to 3.
 * `x` and `y` run from -1 to 1: 0 is centred, and ±1 is as far as the photo can move while still
 * covering the circle (1 = moved right/down, showing more of its left/top).
 */
export type PhotoCrop = { zoom: number; x: number; y: number };

export const MIN_ZOOM = 1;
export const MAX_ZOOM = 3;
export const CENTRED_CROP: PhotoCrop = { zoom: MIN_ZOOM, x: 0, y: 0 };

/** The square of the original photo, in its own pixels, that the circle shows. */
export function cropRegion(width: number, height: number, { zoom, x, y }: PhotoCrop) {
  const side = Math.min(width, height) / zoom;
  return {
    left: ((width - side) / 2) * (1 - x),
    top: ((height - side) / 2) * (1 - y),
    side,
  };
}

export function loadImage(url: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new PhotoReadError());
    image.src = url;
  });
}

/**
 * Draws the cropped square of the photo onto a 512×512 canvas and exports it as JPEG, the format
 * the API accepts from every browser (Safari turns HEIC into JPEG this way).
 */
export async function cropPhoto(file: Blob, crop: PhotoCrop = CENTRED_CROP): Promise<Blob> {
  const url = URL.createObjectURL(file);
  try {
    const image = await loadImage(url);
    const { left, top, side } = cropRegion(image.naturalWidth, image.naturalHeight, crop);

    const canvas = document.createElement('canvas');
    canvas.width = PHOTO_SIZE_PX;
    canvas.height = PHOTO_SIZE_PX;
    const context = canvas.getContext('2d');
    if (!context) throw new PhotoReadError();
    context.drawImage(image, left, top, side, side, 0, 0, PHOTO_SIZE_PX, PHOTO_SIZE_PX);

    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new PhotoReadError())),
        JPEG_TYPE,
        JPEG_QUALITY,
      );
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}
