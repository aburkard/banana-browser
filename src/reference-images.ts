// Reference photos are rendered as thumbnails, and GPT Image bills them by pixel area:
// on October 17, five ESPN photos cost 4,399 input tokens at their original ~600 px
// but 1,008 at 256 px, cutting a GPT Image 2.5 Flare page from $0.045 to $0.021
// with the same result. Gemini bills a fixed 1,120 tokens per image, so smaller
// photos there only shorten the upload. Site layout screenshots keep more detail.
export const PHOTO_MAX_SIDE = 256;
export const LAYOUT_MAX_SIDE = 1024;

/** Limit the copy sent to vision models while retaining the original for display. */
export function pageInputSize(width: number, height: number) {
  const scale = Math.min(1, 3072 / Math.max(width, height));
  return {width: Math.round(width * scale), height: Math.round(height * scale)};
}

function toBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(binary);
}

/** A data URL for the image, downscaled to fit maxSide as JPEG where the browser can; otherwise unchanged. */
export async function shrinkImage(bytes: Uint8Array, mimeType: string, maxSide: number, minEdge = 0): Promise<{dataUrl: string; mimeType: string}> {
  const original = {dataUrl: `data:${mimeType};base64,${toBase64(bytes)}`, mimeType};
  // Skip an unverified optional reference rather than send invalid dimensions to a strict endpoint.
  const fallback = () => {
    if (minEdge) throw new Error('Could not size the reference image');
    return original;
  };
  if (typeof createImageBitmap !== 'function' || typeof OffscreenCanvas !== 'function') return fallback();
  try {
    const bitmap = await createImageBitmap(new Blob([bytes], {type: mimeType}));
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    if (scale === 1 && Math.min(width, height) >= minEdge) { bitmap.close(); return original; }
    // Recraft and FLUX require both edges to be at least 256 px. Pad without stretching.
    const canvas = new OffscreenCanvas(Math.max(minEdge, width), Math.max(minEdge, height));
    const context = canvas.getContext('2d');
    if (!context) { bitmap.close(); return fallback(); }
    // JPEG has no transparency; a white backdrop keeps transparent logos from turning black.
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
    bitmap.close();
    const blob = await canvas.convertToBlob({type: 'image/jpeg', quality: 0.85});
    return {dataUrl: `data:image/jpeg;base64,${toBase64(new Uint8Array(await blob.arrayBuffer()))}`, mimeType: 'image/jpeg'};
  } catch {
    return fallback();
  }
}
