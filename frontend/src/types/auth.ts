export type PublicUser = {
  id: string;
  username: string;
  email?: string;
  avatarUrl?: string | null;
  createdAt?: string;
  updatedAt?: string;
};

export type LoginPayload = {
  emailOrUsername: string;
  password: string;
};

export type RegisterPayload = {
  username: string;
  email: string;
  password: string;
};

export type UpdateProfilePayload = {
  username?: string;
  email?: string;
};

export type AuthResponse = {
  user: PublicUser;
};
