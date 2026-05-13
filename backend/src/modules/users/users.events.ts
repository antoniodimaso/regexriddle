export const USER_PROFILE_UPDATED = 'user.profile_updated';
export const USER_AVATAR_UPLOADED = 'user.avatar_uploaded';

export type UserProfileUpdatedPayload = {
  userId: string;
  usernameChanged: boolean;
};

export type UserAvatarUploadedPayload = {
  userId: string;
  avatarUrl: string;
  declaredMimeType: string;
  detectedMimeType: string;
  storedMimeType: string;
  sizeBytes: number;
  storedSizeBytes: number;
};
