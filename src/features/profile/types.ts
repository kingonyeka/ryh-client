/** PATCH /account/profile: only the fields that changed. */
export type ProfilePatch = {
  firstName?: string;
  lastName?: string;
};
