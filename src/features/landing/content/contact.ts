/** Frame 05 / 05b: Contact us and "Message sent". */

// TODO(content): the real contact details; these are the frames' placeholders.
export const CONTACT_EMAIL = 'hello@reclaim.example';
export const CONTACT_PHONE = '(817) 555-0100';
const CONTACT_PHONE_TEL = '+18175550100';

export const CONTACT_HERO = {
  eyebrow: 'Contact us',
  title: 'Talk to the Reclaim team',
  intro:
    'Questions about a consultation, the 12-week coaching program or a course? Send us a note. A member of the care team reads every request and replies within one working day.',
  imageAlt: 'Two friends in running jackets hugging and laughing on a park path',
} as const;

export const CONTACT_DETAILS = [
  { id: 'email', label: 'Email', value: CONTACT_EMAIL, href: `mailto:${CONTACT_EMAIL}` },
  { id: 'phone', label: 'Phone', value: CONTACT_PHONE, href: `tel:${CONTACT_PHONE_TEL}` },
  { id: 'hours', label: 'Hours', value: 'Mon–Fri, 8 am – 6 pm CT' },
  { id: 'clinic', label: 'Clinic', value: 'Fort Worth, Texas · consultations are online' },
] as const;

export const REQUEST_TYPES = [
  { value: 'consultation', label: 'Consultation' },
  { value: 'coaching', label: '12-week coaching' },
  { value: 'courses', label: 'Courses' },
  { value: 'billing', label: 'Billing' },
  { value: 'technical', label: 'Technical help' },
  { value: 'other', label: 'Other' },
] as const;

export type RequestType = (typeof REQUEST_TYPES)[number]['value'];

export const MESSAGE_MAX_LENGTH = 500;

export const CONTACT_FORM = {
  title: 'Send us a request',
  // Phone is optional (user, 2026-12-04): the frame says "All fields except additional info".
  note: 'All fields except phone and additional info are required.',
  fullName: { label: 'Full name', hint: 'As you’d like us to address you.' },
  email: { label: 'Email', hint: 'We reply here first.' },
  phone: { label: 'Phone', hint: 'Only if a call is easier.' },
  requestType: {
    label: 'Request type',
    placeholder: 'Choose a request type',
    hint: 'Consultation, coaching, courses, billing, technical help or other.',
  },
  message: {
    label: 'Additional info / description',
    hint: `Optional · up to ${MESSAGE_MAX_LENGTH} characters`,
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
