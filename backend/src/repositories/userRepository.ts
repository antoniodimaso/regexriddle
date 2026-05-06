import { prisma } from '../config/prisma.js';

export function createUser(data: { username: string; email: string; passwordHash: string }) {
  return prisma.user.create({ data });
}

export function findUserByLogin(emailOrUsername: string, normalizedLogin: string) {
  return prisma.user.findFirst({
    where: {
      OR: [{ email: normalizedLogin }, { username: emailOrUsername }]
    }
  });
}

export function findUserById(id: string) {
  return prisma.user.findUnique({ where: { id } });
}

export function updateUserProfile(
  id: string,
  data: { username?: string; avatarUrl?: string | null }
) {
  return prisma.user.update({
    where: { id },
    data: {
      ...(data.username !== undefined ? { username: data.username } : {}),
      ...(data.avatarUrl !== undefined ? { avatarUrl: data.avatarUrl } : {})
    }
  });
}

export function updateUserAvatar(id: string, avatarUrl: string) {
  return prisma.user.update({
    where: { id },
    data: { avatarUrl }
  });
}
