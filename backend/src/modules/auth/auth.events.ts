export const AUTH_REGISTERED = 'auth.registered';
export const AUTH_LOGGED_IN = 'auth.logged_in';
export const AUTH_LOGGED_OUT = 'auth.logged_out';

export type AuthRegisteredPayload = {
  userId: string;
  username: string;
};

export type AuthLoggedInPayload = {
  userId: string;
  username: string;
};

export type AuthLoggedOutPayload = {
  userId: string | null;
};
