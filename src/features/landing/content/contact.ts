/** Frame 05 / 05b: Contact us and "Message sent". */
import { CONTACT_EMAIL } from '@/lib/site-contact';

import { CTA_ROUTES } from '../constants';

export { CONTACT_EMAIL };
// TODO(content): the real contact details; these are the frames' placeholders.
export const CONTACT_PHONE = '(817) 555-0100';
const CONTACT_PHONE_TEL = '+18175550100';

export const CONTACT_HERO = {
  eyebrow: 'Contact us',
  title: 'Talk to the Reclaim team',
  intro:
    'Questions about a consultation, the 12-week coaching program or a course? Send us a note. A member of the care team reads every request and replies within one working day.',
  imageAlt: 'Two friends in running jackets hugging and laughing on a park path',
} as const;

export type ContactDetail = {
  id: 'email' | 'phone' | 'hours' | 'clinic';
  label: string;
  value: string;
  note: string;
  action?: { label: string; href: string };
};

const HOURS = 'Mon–Fri, 8 am – 6 pm CT';

/** WEB·05: the four contact cards. */
export const CONTACT_DETAILS: readonly ContactDetail[] = [
  {
    id: 'email',
    label: 'Email',
    value: CONTACT_EMAIL,
    note: 'We reply within one working day',
    action: { label: 'Send an email', href: `mailto:${CONTACT_EMAIL}` },
  },
  {
    id: 'phone',
    label: 'Phone',
    value: CONTACT_PHONE,
    note: HOURS,
    action: { label: 'Call the care team', href: `tel:${CONTACT_PHONE_TEL}` },
  },
  {
    id: 'hours',
    label: 'Hours',
    value: HOURS,
    note: 'Messages after hours are answered next working day',
  },
  {
    id: 'clinic',
    label: 'Clinic',
    value: 'Fort Worth, Texas',
    note: 'All consultations are online, by secure video',
    action: { label: 'Book online', href: CTA_ROUTES.book },
  },
];

// The contact API's topics, in the frame's order; "My account" and "General question" are new.
export const REQUEST_TYPES = [
  { value: 'consultation', label: 'Consultation' },
  { value: 'program', label: '12-week coaching' },
  { value: 'courses', label: 'Courses' },
  { value: 'billing', label: 'Billing' },
  { value: 'technical', label: 'Technical help' },
  { value: 'account', label: 'My account' },
  { value: 'general', label: 'General question' },
  { value: 'other', label: 'Other' },
] as const;

export type RequestType = (typeof REQUEST_TYPES)[number]['value'];

export const MESSAGE_MIN_LENGTH = 10;
export const MESSAGE_MAX_LENGTH = 500;

export const CONTACT_FORM = {
  title: 'Send us a request',
  // Phone is optional (user, 2026-12-04); the message is required by the API (user, 2026-12-10).
  note: 'All fields except phone are required.',
  fullName: { label: 'Full name', hint: 'As you’d like us to address you.' },
  email: { label: 'Email', hint: 'We reply here first.' },
  phone: { label: 'Phone', hint: 'Only if a call is easier.' },
  requestType: {
    label: 'Request type',
    placeholder: 'Choose a request type',
    hint: 'Pick the closest match so the right person answers.',
  },
  message: {
    label: 'Additional info / description',
    hint: `${MESSAGE_MIN_LENGTH} to ${MESSAGE_MAX_LENGTH} characters`,
  },
  consent: 'I agree that Reclaim can contact me about this request.',
  submit: 'Send request',
  sending: 'Sending…',
  privacy: 'We use your details only to answer this request. Read our',
  privacyLink: 'privacy notice',
} as const;

export const MESSAGE_SENT = {
  title: 'Message sent',
  body: 'Our team has received your request and will reach out to you soon, usually within one working day.',
  reference: 'Reference',
  requestType: 'Request type',
  replyTo: 'We’ll reply to',
  call: 'Or call',
  copyNote: 'A copy of your message is on its way to your inbox.',
  done: 'Done',
  home: 'Back to home',
} as const;
