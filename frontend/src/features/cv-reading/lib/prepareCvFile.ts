/** OCR.space's free plan refuses files over 1 MB (2026-12-16). A phone photo is usually bigger,
 * so a photo is shrunk here (JPEG, longest side ≤ 2400px, lower quality until it fits) — only the
 * copy sent for reading; the CV document itself is uploaded as it is. A PDF is sent unchanged
 * (the backend says so if it's too big). */
const LIMIT = 950 * 1024

export async function prepareCvFile(file: File): Promise<File> {
  if (!file.type.startsWith('image/') || file.size <= LIMIT) return file
  const bitmap = await createImageBitmap(file).catch(() => null)
  if (!bitmap) return file

  let maxSide = 2400
  for (let attempt = 0; attempt < 6; attempt++) {
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)
    canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    const quality = attempt < 2 ? 0.85 : 0.75
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality))
    if (blob && blob.size <= LIMIT) return new File([blob], 'cv.jpg', { type: 'image/jpeg' })
    maxSide = Math.round(maxSide * 0.8)
  }
  return file
}
