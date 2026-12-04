import type { Metadata } from 'next';

import { CONTACT_HERO, ContactPage } from '@/features/landing';

export const metadata: Metadata = {
  title: 'Contact us',
  description: CONTACT_HERO.intro,
};

export default function ContactRoute() {
  return <ContactPage />;
}
