// Keep all edited artwork below the serverless multipart body limit while
// preserving alpha when resizing cutout photos. Existing URLs are not uploads.
const FIELDS = ['fighterAImage', 'fighterBImage', 'promotionBackground'];
const MAX_BYTES = 3 * 1024 * 1024;
async function preparePhoto(file) {
  if (!(file instanceof File)) return null;
  if (!/^image\//.test(file.type)) throw new Error('Choose an image file.');
  if (file.size <= 900 * 1024) return file;
  const bitmap = await createImageBitmap(file);
  try {
    for (const maxSide of [1600, 1200, 900]) {
      const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Could not prepare photo.');
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/webp', 0.84));
      if (blob && blob.size <= 900 * 1024) return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.webp', { type: blob.type });
    }
    throw new Error('Photo is too large. Choose a smaller image.');
  } finally { bitmap.close(); }
}
export async function prepareFightPhotos(form) {
  const photos = await Promise.all(FIELDS.map(field => preparePhoto(form[field])));
  if (photos.reduce((total, photo) => total + (photo?.size || 0), 0) > MAX_BYTES) throw new Error('The combined photos are too large. Choose smaller images.');
  return Object.fromEntries(FIELDS.map((field, i) => [field, photos[i]]));
}
