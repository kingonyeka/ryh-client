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

function loadImage(url: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new PhotoReadError());
    image.src = url;
  });
}

/**
 * Draws the centre square of the photo onto a 512×512 canvas and exports it as JPEG, the format
 * the API accepts from every browser (Safari turns HEIC into JPEG this way).
 */
export async function cropPhoto(file: Blob): Promise<Blob> {
  const url = URL.createObjectURL(file);
  try {
    const image = await loadImage(url);
    const side = Math.min(image.naturalWidth, image.naturalHeight);
    const left = (image.naturalWidth - side) / 2;
    const top = (image.naturalHeight - side) / 2;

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
