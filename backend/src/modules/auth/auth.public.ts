import { getAuthenticatedUserById, loginUser, logoutUser, registerUser } from './auth.service.js';

export type RegisteredUserResult = Awaited<ReturnType<typeof registerUser>>;
export type LoggedInUserResult = Awaited<ReturnType<typeof loginUser>>;

export const authPublicApi = {
  registerUser,
  loginUser,
  logoutUser,
  getAuthenticatedUserById
};
