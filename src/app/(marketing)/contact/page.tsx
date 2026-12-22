import type { Metadata } from 'next';

import { CONTACT_HERO, ContactPage, loadContactDetails } from '@/features/landing';

export const metadata: Metadata = {
  title: 'Contact us',
  description: CONTACT_HERO.intro,
};

export default async function ContactRoute() {
  return <ContactPage details={await loadContactDetails()} />;
}
