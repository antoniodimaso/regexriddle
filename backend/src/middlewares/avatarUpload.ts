import multer from 'multer';
import { ALLOWED_AVATAR_MIME_TYPES, MAX_AVATAR_UPLOAD_BYTES } from '../config/limits.js';
import { ApiError } from '../utils/apiError.js';

export const avatarUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_AVATAR_UPLOAD_BYTES,
    files: 1
  },
  fileFilter: (_req, file, callback) => {
    if (!ALLOWED_AVATAR_MIME_TYPES.includes(file.mimetype as (typeof ALLOWED_AVATAR_MIME_TYPES)[number])) {
      callback(new ApiError(400, 'Only jpeg, png, webp and gif avatar images are allowed'));
      return;
    }

    callback(null, true);
  }
});
