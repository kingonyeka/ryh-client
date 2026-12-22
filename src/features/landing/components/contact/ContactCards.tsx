import Link from 'next/link';

import { ClockIcon, MailIcon, MapPinIcon, PhoneIcon } from '@/components/ui/icons';

import { CONTACT_DETAILS, type ContactDetail } from '../../content/contact';

const ICONS = { email: MailIcon, phone: PhoneIcon, hours: ClockIcon, clinic: MapPinIcon } as const;

/** WEB·05: four ways to reach us, two by two (the admin app's details where it has them). */
export function ContactCards({
  details = CONTACT_DETAILS,
}: {
  details?: readonly ContactDetail[];
}) {
  return (
    // Two by two only where the email still fits on one line.
    <div className="@container">
      <ul className="grid gap-3 @[30rem]:grid-cols-2">
        {details.map(({ id, label, value, note, action }) => {
          const Icon = ICONS[id];
          return (
            <li
              key={id}
              className="flex min-w-0 flex-col items-start rounded-2xl border border-border bg-background p-5"
            >
              <p className="flex items-center gap-2.5">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-orange-50 text-primary">
                  <Icon className="size-5" />
                </span>
                <span className="text-eyebrow text-muted uppercase">{label}</span>
              </p>
              <p className="mt-3 max-w-full text-body-lg font-semibold break-words text-action-text">
                {value}
              </p>
              <p className="mt-1 text-caption text-muted">{note}</p>
              {action && (
                <Link
                  href={action.href}
                  className="mt-auto inline-flex items-center gap-2 rounded-sm pt-3 text-body-sm font-semibold text-orange-700 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                >
                  {action.label}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
