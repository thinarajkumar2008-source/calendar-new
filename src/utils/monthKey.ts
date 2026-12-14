/**
 * Generates a unique monthly identifier in YYYY-MM format.
 * Example: (2026, 0) -> "2026-01", (2026, 5) -> "2026-06", (2026, 11) -> "2026-12"
 */
export function getMonthKey(year: number, monthIndex: number): string {
  const paddedMonth = String(monthIndex + 1).padStart(2, '0');
  return `${year}-${paddedMonth}`;
}

export const ACCEPTED_IMAGE_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
] as const;

export const ACCEPTED_IMAGE_EXTENSIONS = /\.(jpe?g|png|webp)$/i;

export function isSupportedImageFile(file: File): boolean {
  if (ACCEPTED_IMAGE_TYPES.includes(file.type as (typeof ACCEPTED_IMAGE_TYPES)[number])) {
    return true;
  }
  return ACCEPTED_IMAGE_EXTENSIONS.test(file.name);
}

/**
 * Reads a File into a base64 Data URL so it stays stable across month switches.
 */
export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Unable to read image file.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}
