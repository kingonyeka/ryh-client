import { z } from 'zod';

// PATCH /account/profile rule: names are 1–50 characters.
const NAME_MAX_LENGTH = 50;

function nameField(label: string) {
  return z
    .string()
    .trim()
    .min(1, `Enter your ${label}`)
    .max(NAME_MAX_LENGTH, `Use ${NAME_MAX_LENGTH} characters or fewer`);
}

/** P2·45 Personal details: the parts of the profile the member can edit here. */
export const personalDetailsSchema = z.object({
  firstName: nameField('first name'),
  lastName: nameField('last name'),
});

export type PersonalDetails = z.infer<typeof personalDetailsSchema>;
