import type { Express } from 'express';
import { randomUUID } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { env } from '../../config/env.js';
import {
  ALLOWED_AVATAR_MIME_TYPES,
  AVATAR_PUBLIC_DIR,
  AVATAR_UPLOAD_SUBDIRECTORY
} from '../../config/limits.js';
import { ApiError } from '../../shared/errors/apiError.js';
import {
  sanitizeAvatarImage,
  SANITIZED_AVATAR_EXTENSION,
  SANITIZED_AVATAR_MIME_TYPE
} from './imageProcessor.js';

type AllowedAvatarMimeType = (typeof ALLOWED_AVATAR_MIME_TYPES)[number];

export type StoredAvatarFile = {
  avatarUrl: string;
  detectedMimeType: AllowedAvatarMimeType;
  storedMimeType: typeof SANITIZED_AVATAR_MIME_TYPE;
  storedSizeBytes: number;
};

function hasPrefix(buffer: Buffer, prefix: number[]): boolean {
  return prefix.every((byte, index) => buffer[index] === byte);
}

function detectAvatarMimeType(buffer: Buffer): AllowedAvatarMimeType | null {
  if (buffer.length >= 3 && hasPrefix(buffer, [0xff, 0xd8, 0xff])) return 'image/jpeg';
  if (buffer.length >= 8 && hasPrefix(buffer, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return 'image/png';
  if (buffer.length >= 12 && buffer.subarray(0, 4).toString('ascii') === 'RIFF' && buffer.subarray(8, 12).toString('ascii') === 'WEBP') return 'image/webp';

  return null;
}

export async function storeAvatarFile(userId: string, file: Express.Multer.File): Promise<StoredAvatarFile> {
  const declaredMimeType = file.mimetype as AllowedAvatarMimeType;
  if (!ALLOWED_AVATAR_MIME_TYPES.includes(declaredMimeType)) {
    throw new ApiError(400, 'Only jpeg, png and webp avatar images are allowed', 'UPLOAD_ERROR');
  }

  const detectedMimeType = detectAvatarMimeType(file.buffer);
  if (!detectedMimeType || detectedMimeType !== declaredMimeType) {
    throw new ApiError(400, 'Avatar file content does not match the declared image type', 'UPLOAD_ERROR');
  }

  const sanitizedBuffer = await sanitizeAvatarImage(file.buffer);
  const filename = `${userId}-${Date.now()}-${randomUUID()}${SANITIZED_AVATAR_EXTENSION}`;
  const publicPath = `/${AVATAR_PUBLIC_DIR}/${filename}`;
  const absoluteDirectory = join(process.cwd(), env.uploadsRootDirectory, AVATAR_UPLOAD_SUBDIRECTORY);
  const absolutePath = join(absoluteDirectory, filename);

  await mkdir(absoluteDirectory, { recursive: true });
  await writeFile(absolutePath, sanitizedBuffer);

  return {
    avatarUrl: publicPath,
    detectedMimeType,
    storedMimeType: SANITIZED_AVATAR_MIME_TYPE,
    storedSizeBytes: sanitizedBuffer.byteLength
  };
}

function getStoredAvatarAbsolutePath(avatarUrl?: string | null): string | null {
  if (!avatarUrl) return null;

  const expectedPrefix = `/${AVATAR_PUBLIC_DIR}/`;
  if (!avatarUrl.startsWith(expectedPrefix)) return null;

  const filename = basename(avatarUrl);
  if (!filename || filename !== avatarUrl.slice(expectedPrefix.length)) return null;
  if (!filename.endsWith(SANITIZED_AVATAR_EXTENSION)) return null;

  return join(process.cwd(), env.uploadsRootDirectory, AVATAR_UPLOAD_SUBDIRECTORY, filename);
}

export async function deleteStoredAvatarFile(avatarUrl?: string | null, replacementAvatarUrl?: string | null): Promise<void> {
  if (!avatarUrl || avatarUrl === replacementAvatarUrl) return;

  const absolutePath = getStoredAvatarAbsolutePath(avatarUrl);
  if (!absolutePath) return;

  try {
    await unlink(absolutePath);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
      throw error;
    }
  }
}
