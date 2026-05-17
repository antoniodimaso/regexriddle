export const MAX_PATTERN_LENGTH = 120;
export const MAX_CONTROL_STRING_LENGTH = 200;
export const MAX_CHALLENGE_TITLE_LENGTH = 80;
export const MAX_CHALLENGE_DESCRIPTION_LENGTH = 500;
export const MAX_AVATAR_URL_LENGTH = 500;

export const MAX_POSITIVE_CONTROLS = 10;
export const MAX_NEGATIVE_CONTROLS = 10;
export const MAX_CHALLENGE_CREATIONS_PER_DAY = 2;
export const MAX_ATTEMPTS_PER_CHALLENGE = 5;

export const ALLOWED_REGEX_FLAGS = /^[imu]*$/;

export const MAX_AVATAR_UPLOAD_BYTES = 1024 * 1024;
export const ALLOWED_AVATAR_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const AVATAR_PUBLIC_ROOT = 'uploads';
export const AVATAR_UPLOAD_SUBDIRECTORY = 'avatars';
export const AVATAR_PUBLIC_DIR = `${AVATAR_PUBLIC_ROOT}/${AVATAR_UPLOAD_SUBDIRECTORY}`;
