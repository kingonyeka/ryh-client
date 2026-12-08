import { ContactDetails } from './ContactDetails';
import { ContactForm } from './ContactForm';
import { ScrollReveal } from '../shared/ScrollReveal';

/** Frame 05: contact details beside the request form. */
export function ContactPage() {
  return (
    <main className="flex-1 bg-surface">
      <div className="mx-auto grid max-w-360 gap-12 px-6 pt-10 pb-16 md:px-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,37.5rem)] lg:gap-16 lg:px-20 lg:pt-18 lg:pb-24 3xl:max-w-400">
        <ContactDetails />
        <ScrollReveal>
          <ContactForm />
        </ScrollReveal>
      </div>
    </main>
  );
}
