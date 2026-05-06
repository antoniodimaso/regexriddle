import { serializeUser, type UserForSerialization } from '../serializers/userSerializer.js';

export function toPublicUser(user: UserForSerialization) {
  return serializeUser(user);
}
