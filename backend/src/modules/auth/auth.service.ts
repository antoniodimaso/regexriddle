import bcrypt from 'bcrypt';
import { PASSWORD_SALT_ROUNDS } from '../../config/security.js';
import { commandSucceeded } from '../../shared/application/commandResult.js';
import { ApiError } from '../../shared/errors/apiError.js';
import { usersPublicApi } from '../users/users.public.js';
import { AUTH_LOGGED_IN, AUTH_LOGGED_OUT, AUTH_REGISTERED } from './auth.events.js';

export async function registerUser(input: { username: string; email: string; password: string }) {
  const passwordHash = await bcrypt.hash(input.password, PASSWORD_SALT_ROUNDS);

  const user = await usersPublicApi.registerCredentialsUser({
    username: input.username,
    email: input.email,
    passwordHash
  });

  return commandSucceeded(user, [
    {
      type: AUTH_REGISTERED,
      payload: {
        userId: user.id,
        username: user.username
      }
    }
  ]);
}

export async function loginUser(input: { emailOrUsername: string; password: string }) {
  const user = await usersPublicApi.getUserForAuthentication(input.emailOrUsername);

  if (!user) {
    throw new ApiError(401, 'Invalid credentials', 'INVALID_CREDENTIALS');
  }

  const passwordMatches = await bcrypt.compare(input.password, user.passwordHash);
  if (!passwordMatches) {
    throw new ApiError(401, 'Invalid credentials', 'INVALID_CREDENTIALS');
  }

  const { passwordHash: _passwordHash, ...sessionUser } = user;

  return commandSucceeded(sessionUser, [
    {
      type: AUTH_LOGGED_IN,
      payload: {
        userId: user.id,
        username: user.username
      }
    }
  ]);
}

export async function logoutUser(userId: string | null) {
  return commandSucceeded(
    { userId },
    [
      {
        type: AUTH_LOGGED_OUT,
        payload: { userId }
      }
    ]
  );
}

export async function getAuthenticatedUserById(id: string) {
  return usersPublicApi.getSessionUserById(id);
}
