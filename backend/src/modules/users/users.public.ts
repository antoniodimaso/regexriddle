import {
  getPublicUserById,
  getPublicUserByUsername,
  getUserForAuthentication,
  registerCredentialsUser,
  updateOwnProfile,
  uploadOwnAvatar
} from './users.service.js';

export type UserCredentials = Awaited<ReturnType<typeof getUserForAuthentication>>;
export type PublicUserRecord = NonNullable<Awaited<ReturnType<typeof getPublicUserById>>>;
export type ProfileUserRecord = NonNullable<Awaited<ReturnType<typeof getPublicUserByUsername>>>;
export type UpdatedUserProfileResult = Awaited<ReturnType<typeof updateOwnProfile>>;
export type UploadedAvatarResult = Awaited<ReturnType<typeof uploadOwnAvatar>>;

export const usersPublicApi = {
  registerCredentialsUser,
  getUserForAuthentication,
  getPublicUserById,
  getPublicUserByUsername,
  updateOwnProfile,
  uploadOwnAvatar
};
