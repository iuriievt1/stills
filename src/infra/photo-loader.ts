import type { Photo, PhotoFormat } from "@/domain/photo";

const HEIC_JPEG_QUALITY = 0.92;

export async function loadPhotoFromFile(
  file: File,
  format: PhotoFormat,
): Promise<Photo> {
  try {
    return await loadPhotoFromBlob(file, file.name);
  } catch (error) {
    if (format.id !== "heic") throw error;
    const { heicTo } = await import("heic-to");
    const jpeg = await heicTo({
      blob: file,
      type: "image/jpeg",
      quality: HEIC_JPEG_QUALITY,
    });
    return loadPhotoFromBlob(jpeg, file.name);
  }
}

export function loadPhotoFromUrl(url: string): Promise<Photo> {
  return decodePhoto(url, url.slice(url.lastIndexOf("/") + 1));
}

export function releasePhoto(photo: Photo): void {
  if (photo.url.startsWith("blob:")) URL.revokeObjectURL(photo.url);
}

async function loadPhotoFromBlob(blob: Blob, name: string): Promise<Photo> {
  const url = URL.createObjectURL(blob);
  try {
    return await decodePhoto(url, name);
  } catch (error) {
    URL.revokeObjectURL(url);
    throw error;
  }
}

async function decodePhoto(url: string, name: string): Promise<Photo> {
  const image = new Image();
  image.src = url;
  await image.decode();
  return { name, url, width: image.naturalWidth, height: image.naturalHeight };
}
