import type { ContactDetail } from '../../content/contact';
import { ContactDetails } from './ContactDetails';
import { ContactForm } from './ContactForm';
import { ScrollReveal } from '../shared/ScrollReveal';

/** Frame 05: contact details beside the request form, ending level (user, 2026-12-17). */
export function ContactPage({ details }: { details?: readonly ContactDetail[] }) {
  return (
    <main className="flex-1 bg-surface">
      <div className="grid gap-12 px-6 pt-10 pb-16 md:px-10 lg:grid-cols-2 lg:px-page lg:pt-18 lg:pb-24 min-[90rem]:grid-cols-[minmax(0,1fr)_minmax(0,37.5rem)] min-[90rem]:gap-16">
        <ContactDetails details={details} />
        <ScrollReveal>
          <ContactForm />
        </ScrollReveal>
      </div>
    </main>
  );
}
