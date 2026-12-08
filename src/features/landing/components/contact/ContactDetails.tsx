import Image from 'next/image';

import contactImage from '@/assets/marketing/courses/masterclass.jpg';
import { ClockIcon, MailIcon, MapPinIcon, PhoneIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

import { CONTACT_DETAILS, CONTACT_HERO } from '../../content/contact';
import { ENTRANCE_CLASS, entrance } from '../shared/hero-entrance';

const ICONS = { email: MailIcon, phone: PhoneIcon, hours: ClockIcon, clinic: MapPinIcon } as const;

/** Frame 05, left column: the promise, how to reach us, and a photo. */
export function ContactDetails() {
  return (
    <div className="flex min-w-0 flex-col">
      <p style={entrance(0)} className={cn('text-overline text-primary uppercase', ENTRANCE_CLASS)}>
        {CONTACT_HERO.eyebrow}
      </p>
      <h1
        style={entrance(1)}
        className={cn(
          'mt-7 text-display text-action-text md:text-display-lg md:leading-17.5',
          ENTRANCE_CLASS,
        )}
      >
        {CONTACT_HERO.title}
      </h1>
      <p
        style={entrance(2)}
        className={cn('mt-7 max-w-152 text-body-md text-muted', ENTRANCE_CLASS)}
      >
        {CONTACT_HERO.intro}
      </p>
      <ul style={entrance(3)} className={cn('mt-7 flex flex-col gap-4', ENTRANCE_CLASS)}>
        {CONTACT_DETAILS.map((detail) => {
          const Icon = ICONS[detail.id];
          const value =
            'href' in detail ? (
              <a href={detail.href} className="underline-offset-2 hover:underline">
                {detail.value}
              </a>
            ) : (
              detail.value
            );
          return (
            <li key={detail.id} className="flex items-center gap-3.5">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-navy-200 text-navy-900">
                <Icon className="size-5" />
              </span>
              <span className="flex min-w-0 flex-col">
                <span className="text-caption text-muted">{detail.label}</span>
                <span className="text-body-md font-semibold break-words text-action-text">
                  {value}
                </span>
              </span>
            </li>
          );
        })}
      </ul>
      <div
        style={entrance(4)}
        className={cn(
          'relative mt-7 aspect-3/2 w-full overflow-hidden rounded-lg md:aspect-77/30',
          ENTRANCE_CLASS,
        )}
      >
        <Image
          placeholder="blur"
          src={contactImage}
          alt={CONTACT_HERO.imageAlt}
          fill
          loading="eager"
          sizes="(min-width: 90rem) 38.5rem, (min-width: 64rem) 45vw, 100vw"
          className="object-cover object-[50%_30%]"
        />
      </div>
    </div>
  );
}
