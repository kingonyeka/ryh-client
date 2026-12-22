import type { ContactKind } from '../../api';

// Not designed: the words of the change-email and change-mobile dialogs.
export const CONTACT_COPY: Record<
  ContactKind,
  {
    changeTitle: string;
    addTitle: string;
    lead: string;
    fieldLabel: string;
    fieldHint: string;
    sentBy: string;
    confirmLead: string;
    toastTitle: string;
    toastBody: string;
  }
> = {
  email: {
    changeTitle: 'Change your email',
    addTitle: 'Add an email',
    lead: "We'll send a code to the new address. Nothing changes until you enter it.",
    fieldLabel: 'New email',
    fieldHint: 'You log in and get your emails here.',
    sentBy: 'We emailed a 6-digit code to',
    confirmLead: 'Enter it to use this email from now on.',
    toastTitle: 'Email updated',
    toastBody: "We've let your old address know.",
  },
  phone: {
    changeTitle: 'Change your mobile number',
    addTitle: 'Add a mobile number',
    lead: "We'll text a code to the new number. Nothing changes until you enter it.",
    fieldLabel: 'New mobile number',
    fieldHint: 'Your country code, then the number.',
    sentBy: 'We texted a 6-digit code to',
    confirmLead: 'Enter it to use this number from now on.',
    toastTitle: 'Mobile number updated',
    toastBody: 'Reminders and codes go to this number now.',
  },
};

export const CODE_LENGTH = 6;
/** The API lets a new code be sent after 30 seconds. */
export const RESEND_WAIT_SECONDS = 30;
