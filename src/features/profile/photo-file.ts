const MEGABYTE = 1024 * 1024;
export const PHOTO_MAX_BYTES = 5 * MEGABYTE;

// HEIC is accepted: the browser converts the crop to JPEG before upload. Some browsers report
// no type for HEIC files, so the extension is checked too.
export const PHOTO_ACCEPT = 'image/jpeg,image/png,image/webp,image/heic,image/heif';
const ACCEPTED_TYPES = PHOTO_ACCEPT.split(',');
const ACCEPTED_EXTENSION = /\.(jpe?g|png|webp|heic|heif)$/i;

/** Why the chosen file can't be used, or undefined when it can. */
export function checkPhotoFile(file: File) {
  const isAccepted = ACCEPTED_TYPES.includes(file.type) || ACCEPTED_EXTENSION.test(file.name);
  if (!isAccepted) return 'Choose a JPG, PNG or HEIC photo.';
  if (file.size > PHOTO_MAX_BYTES) return 'Choose a photo under 5 MB.';
  return undefined;
}
