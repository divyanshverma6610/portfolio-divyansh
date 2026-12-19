import type { Upload } from './github';

// Match the existing covers. Only the rendered square leaves the browser.
export async function prepareCover(file: File): Promise<Upload> {
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type))
    throw new Error('Choose a JPG, PNG or WebP image.');
  if (file.size > 20 * 1024 * 1024) throw new Error('Choose an image under 20 MB.');
  const image = new Image();
  image.src = URL.createObjectURL(file);
  try {
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 800;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#151515';
    ctx.fillRect(0, 0, 800, 800);
    const { naturalWidth: w, naturalHeight: h } = image;
    const size = Math.min(w, h);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(image, (w - size) / 2, (h - size) / 2, size, size, 0, 0, 800, 800);
    const preview = canvas.toDataURL('image/webp', .86);
    if (!preview.startsWith('data:image/webp;')) throw new Error('WebP unavailable');
    return { path: '/showcase/upload-' + crypto.randomUUID() + '.webp', preview };
  } catch {
    throw new Error('Unable to prepare the cover. Try another image or use an up-to-date browser.');
  } finally {
    URL.revokeObjectURL(image.src);
  }
}
