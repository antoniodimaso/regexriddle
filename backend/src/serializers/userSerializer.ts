export type UserForSerialization = {
  id: string;
  username: string;
  email: string;
  avatarUrl: string | null;
  createdAt: Date;
};

export function serializeUser(user: UserForSerialization) {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    avatarUrl: user.avatarUrl,
    createdAt: user.createdAt
  };
}
