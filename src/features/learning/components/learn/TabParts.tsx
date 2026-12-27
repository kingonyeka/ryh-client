import Link from 'next/link';
import type { ComponentType, ReactNode } from 'react';

import { ButtonLink } from '@/components/ui/ButtonLink';
import {
  ArrowRightIcon,
  CertificateIcon,
  CheckCircleIcon,
  PlayCircleIcon,
  SearchIcon,
  type IconProps,
} from '@/components/ui/icons';

const ICON_CLASSES = 'flex size-10 items-center justify-center rounded-md';

type DashedCardProps = {
  icon: 'search' | 'certificate';
  title: string;
  text: string;
  link: { href: string; label: string };
};

/** The dashed card after a tab's courses: "Add another course", "Coaching certificate". */
export function DashedCard({ icon, title, text, link }: DashedCardProps) {
  const isCertificate = icon === 'certificate';
  const Icon = isCertificate ? CertificateIcon : SearchIcon;
  return (
    <li className="flex min-h-80 flex-col items-center justify-center rounded-lg border border-dashed border-navy-300 px-8 py-10 text-center">
      <span
        aria-hidden="true"
        className={`${ICON_CLASSES} ${isCertificate ? 'bg-success-50 text-success-800' : 'bg-background text-heading'}`}
      >
        <Icon className="size-5" />
      </span>
      <h3 className="mt-4 text-title text-heading">{title}</h3>
      <p className="mt-3 max-w-70 text-caption text-muted">{text}</p>
      <Link
        href={link.href}
        className="mt-4 inline-flex items-center gap-2 rounded-sm text-caption font-semibold text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
      >
        {link.label}
        <ArrowRightIcon className="size-4" />
      </Link>
    </li>
  );
}

const EMPTY_ICONS: Record<'play' | 'certificate' | 'check', ComponentType<IconProps>> = {
  play: PlayCircleIcon,
  certificate: CertificateIcon,
  check: CheckCircleIcon,
};

type Action = { href: string; label: string };

type TabEmptyProps = {
  icon: keyof typeof EMPTY_ICONS;
  title: string;
  text: ReactNode;
  secondary?: Action;
  primary?: Action;
};

/** LV·06/07/08: an empty tab, and what to do about it. */
export function TabEmpty({ icon, title, text, secondary, primary }: TabEmptyProps) {
  const Icon = EMPTY_ICONS[icon];
  return (
    <div className="flex flex-col gap-6 rounded-lg border border-border bg-background p-6 md:p-8 lg:flex-row lg:items-center">
      <span
        aria-hidden="true"
        className="flex size-14 shrink-0 items-center justify-center rounded-md bg-orange-50 text-accent"
      >
        <Icon className="size-6" />
      </span>
      <div className="min-w-0 lg:flex-1">
        <h3 className="text-title text-heading">{title}</h3>
        <p className="mt-2 max-w-150 text-body-sm text-muted">{text}</p>
      </div>
      <div className="flex flex-col gap-3 md:flex-row">
        {secondary && (
          <ButtonLink href={secondary.href} variant="secondary" className="md:w-46">
            {secondary.label}
          </ButtonLink>
        )}
        {primary && (
          <ButtonLink href={primary.href} className="md:w-46">
            {primary.label}
          </ButtonLink>
        )}
      </div>
    </div>
  );
}
