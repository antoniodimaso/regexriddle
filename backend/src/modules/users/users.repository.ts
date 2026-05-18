import { prisma } from '../../infrastructure/prisma/client.js';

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

export function findUserByUsername(username: string) {
  return prisma.user.findUnique({ where: { username } });
}

export function updateUserProfile(id: string, data: { username?: string }) {
  return prisma.user.update({
    where: { id },
    data: {
      ...(data.username !== undefined ? { username: data.username } : {})
    }
  });
}

export function updateUserAvatar(id: string, avatarUrl: string) {
  return prisma.user.update({
    where: { id },
    data: { avatarUrl }
  });
}
