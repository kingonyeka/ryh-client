// What POST /health/documents takes: PDF, Word, PNG or JPG, up to 10 MB.

const MAX_MB = 10;
const BYTES_PER_MB = 1024 * 1024;
export const MAX_FILE_BYTES = MAX_MB * BYTES_PER_MB;
export const ACCEPTED_RESULTS = '.pdf,.doc,.docx,.png,.jpg,.jpeg';
const EXTENSIONS = ACCEPTED_RESULTS.split(',');

/** Why a file can't be sent, or undefined if it can. */
export function fileProblem(file: File): string | undefined {
  const name = file.name.toLowerCase();
  if (!EXTENSIONS.some((extension) => name.endsWith(extension))) {
    return 'Choose a PDF, Word document, PNG or JPG.';
  }
  if (file.size > MAX_FILE_BYTES) return `Files can be up to ${MAX_MB} MB.`;
  return undefined;
}

/** "1.2 MB", "340 KB" */
export function formatSize(bytes: number) {
  if (bytes >= BYTES_PER_MB) return `${(bytes / BYTES_PER_MB).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}
