import type { Prisma } from '@prisma/client';
import { prisma } from '../../infrastructure/prisma/client.js';

const sessionUserSelect = {
  id: true,
  username: true,
  email: true,
  avatarUrl: true,
  createdAt: true
} satisfies Prisma.UserSelect;

const authenticationUserSelect = {
  ...sessionUserSelect,
  passwordHash: true
} satisfies Prisma.UserSelect;

const publicUserSelect = {
  id: true,
  username: true,
  avatarUrl: true,
  createdAt: true
} satisfies Prisma.UserSelect;

const avatarOwnerSelect = {
  avatarUrl: true
} satisfies Prisma.UserSelect;

export function createUser(data: { username: string; email: string; passwordHash: string }) {
  return prisma.user.create({
    data,
    select: sessionUserSelect
  });
}

export function findUserByLogin(emailOrUsername: string, normalizedLogin: string) {
  return prisma.user.findFirst({
    where: {
      OR: [{ email: normalizedLogin }, { username: emailOrUsername }]
    },
    select: authenticationUserSelect
  });
}

export function findSessionUserById(id: string) {
  return prisma.user.findUnique({
    where: { id },
    select: sessionUserSelect
  });
}

export function findPublicUserByUsername(username: string) {
  return prisma.user.findUnique({
    where: { username },
    select: publicUserSelect
  });
}

export function findAvatarOwnerById(id: string) {
  return prisma.user.findUnique({
    where: { id },
    select: avatarOwnerSelect
  });
}

export function updateUserProfile(id: string, data: { username?: string }) {
  return prisma.user.update({
    where: { id },
    data: {
      ...(data.username !== undefined ? { username: data.username } : {})
    },
    select: sessionUserSelect
  });
}

export function updateUserAvatar(id: string, avatarUrl: string) {
  return prisma.user.update({
    where: { id },
    data: { avatarUrl },
    select: sessionUserSelect
  });
}
