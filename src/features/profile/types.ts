/** PATCH /account/profile: only the fields that changed. */
export type ProfilePatch = {
  firstName?: string;
  lastName?: string;
};

/** POST /account/password. Accounts without a password (Google or Apple) leave out the current one. */
export type PasswordChange = {
  currentPassword?: string;
  newPassword: string;
};

/** 200 from POST /account/password. This device stays signed in; every other one is signed out. */
export type PasswordChangeResult = {
  passwordUpdated: true;
  passwordChangedAt: string;
  otherDevicesSignedOut: number;
};
