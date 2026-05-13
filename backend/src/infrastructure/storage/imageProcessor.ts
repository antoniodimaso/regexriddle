import sharp from 'sharp';
import { ApiError } from '../../shared/errors/apiError.js';

export const SANITIZED_AVATAR_MIME_TYPE = 'image/webp' as const;
export const SANITIZED_AVATAR_EXTENSION = '.webp' as const;

export async function sanitizeAvatarImage(buffer: Buffer): Promise<Buffer> {
  try {
    return await sharp(buffer, { failOn: 'error' })
      .rotate()
      .resize(256, 256, {
        fit: 'cover',
        withoutEnlargement: true
      })
      .webp({ quality: 85 })
      .toBuffer();
  } catch {
    throw new ApiError(400, 'Invalid avatar image', 'UPLOAD_ERROR');
  }
}
