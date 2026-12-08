import Image from 'next/image';

import doctorImage from '@/assets/marketing/about/dr-dieter.jpg';
import { CheckCircleIcon } from '@/components/ui/icons';

import { ABOUT_PHYSICIAN, PHYSICIAN_SECTION_ID } from '../../content/about';

const TITLE_ID = 'physician-title';

/** "Meet your physician" on navy: photo, who Dr. Dieter is, and three credentials. */
export function PhysicianSection() {
  return (
    <section id={PHYSICIAN_SECTION_ID} aria-labelledby={TITLE_ID} className="bg-brand-deep">
      <div className="mx-auto flex max-w-360 flex-col gap-12 px-6 py-16 md:px-10 md:py-20 lg:flex-row lg:items-center lg:gap-16 lg:px-20 lg:py-24 3xl:max-w-400">
        <div
          data-reveal
          className="relative aspect-19/22 w-full max-w-95 shrink-0 overflow-hidden rounded-2xl"
        >
          <Image
            placeholder="blur"
            src={doctorImage}
            alt={ABOUT_PHYSICIAN.imageAlt}
            fill
            sizes="(min-width: 48rem) 24rem, 100vw"
            className="object-cover object-top"
          />
        </div>
        <div data-reveal>
          <p className="text-overline text-primary uppercase">{ABOUT_PHYSICIAN.eyebrow}</p>
          <h2 id={TITLE_ID} className="mt-4 text-h1 text-on-brand md:text-display">
            {ABOUT_PHYSICIAN.title}
          </h2>
          <p className="mt-5 max-w-156 text-body-md text-navy-100">{ABOUT_PHYSICIAN.description}</p>
          <ul className="mt-4 flex flex-col gap-5">
            {ABOUT_PHYSICIAN.credentials.map((credential) => (
              <li
                key={credential}
                data-reveal
                className="flex items-center gap-4 text-body-md text-on-brand"
              >
                <CheckCircleIcon className="size-5 shrink-0 text-primary" />
                {credential}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
