/** POST /auth/login */
export type LoginRequest = {
  email: string;
  password: string;
  /** Keeps the refresh cookie for 30 days instead of until the browser closes. */
  rememberMe: boolean;
};
