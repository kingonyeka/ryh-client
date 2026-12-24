import Link from 'next/link';
import { useState, type ComponentType } from 'react';

import doctorImage from '@/assets/marketing/about/dr-dieter.jpg';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { ContentImage } from '@/components/ui/ContentImage';
import {
  CalendarIcon,
  CompassIcon,
  PhoneIcon,
  ReportIcon,
  UsersIcon,
  VideoIcon,
  type IconProps,
} from '@/components/ui/icons';
import { PriceText } from '@/features/checkout';
import { cn } from '@/lib/utils';

import { CTA_ROUTES, MARKETING_ROUTES } from '../constants';
import { getNextCohort } from '../content/cohort';
import { getServices, SERVICES_MENU, type Service } from '../content/services';

const ICONS: Record<Service['id'], ComponentType<IconProps>> = {
  fit: PhoneIcon,
  strategy: ReportIcon,
  program: UsersIcon,
};

const FOCUS_CLASSES =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

type ServiceCardProps = { service: Service; onNavigate: () => void };

function ServiceCard({ service, onNavigate }: ServiceCardProps) {
  const { id, title, meta, description, badge, price, priceNote, action, href, more } = service;
  const Icon = ICONS[id];

  return (
    // The link at the foot covers the card, so all of it can be clicked.
    <li className="relative flex flex-col rounded-2xl border border-border bg-background p-6 transition-shadow hover:shadow-raised">
      <div className="flex items-center justify-between gap-2">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-orange-50 text-primary">
          <Icon className="size-5" />
        </span>
        {badge && (
          <span className="rounded-md bg-orange-50 px-2.5 py-1.5 text-eyebrow text-orange-700 uppercase">
            {badge}
          </span>
        )}
      </div>
      <h3 className="mt-4 text-subheading font-semibold text-action-text">{title}</h3>
      <p className="mt-2 text-caption font-semibold text-muted">{meta}</p>
      <p className="mt-2 mb-6 text-body-compact text-muted xl:mb-12">{description}</p>
      {more && (
        // Above the card-wide link, so it can be clicked on its own.
        <Link
          href={more.href}
          onClick={onNavigate}
          className={`relative z-10 mt-auto mb-4 self-start rounded-sm text-body-sm font-semibold text-action-text underline hover:text-orange-700 ${FOCUS_CLASSES}`}
        >
          {more.label}
        </Link>
      )}
      <div className={cn('border-t border-border pt-4', !more && 'mt-auto')}>
        <p className="flex items-baseline gap-2 text-action-text">
          <span className="text-h3">
            <PriceText text={price} />
          </span>
          <span className="text-caption text-muted">
            <PriceText text={priceNote} />
          </span>
        </p>
        <Link
          href={href}
          onClick={onNavigate}
          className={`mt-2 inline-flex items-center gap-2 rounded-sm text-body-sm font-semibold text-orange-700 after:absolute after:inset-0 after:rounded-2xl hover:underline ${FOCUS_CLASSES}`}
        >
          {action}
        </Link>
      </div>
    </li>
  );
}

/** WEB·S1: the three services, the assessment for anyone unsure, and how it works. */
type ServicesPanelProps = {
  /** The page the menu is open on: "Join the program"'s Back returns there. */
  from: string;
  onNavigate: () => void;
};

export function ServicesPanel({ from, onNavigate }: ServicesPanelProps) {
  // Only ever rendered after a click, so today's date can't differ from the server's.
  const [services] = useState(() => getServices(getNextCohort(new Date()), from));
  const { eyebrow, intro, help, facts, contact } = SERVICES_MENU;

  return (
    <>
      <div className="px-12 py-8 xl:px-page xl:py-10">
        <p className="flex items-baseline gap-3">
          <span className="text-eyebrow text-primary uppercase">{eyebrow}</span>
          <span className="text-body-sm text-muted">{intro}</span>
        </p>
        {/* The four cards start and end level (user, 2026-12-17). */}
        <div className="mt-5 grid grid-cols-[minmax(0,1fr)_19rem] gap-6 xl:grid-cols-[minmax(0,1fr)_21.25rem]">
          <ul className="grid grid-cols-3 gap-4">
            {services.map((service) => (
              <ServiceCard key={service.id} service={service} onNavigate={onNavigate} />
            ))}
          </ul>
          <section
            aria-label={help.title}
            className="flex flex-col rounded-2xl bg-navy-900 p-7 text-on-brand"
          >
            <span className="flex size-11 items-center justify-center rounded-lg bg-on-brand/10">
              <CompassIcon className="size-5" />
            </span>
            <h3 className="mt-4 text-subheading font-semibold">{help.title}</h3>
            <p className="mt-4 mb-8 text-body-compact">{help.body}</p>
            <ButtonLink
              href={CTA_ROUTES.assessment}
              size="md"
              isFullWidth
              className="mt-auto text-label"
              onClick={onNavigate}
            >
              {help.cta}
            </ButtonLink>
            <p className="mt-4 flex items-center gap-2.5 text-eyebrow font-normal">
              <span className="relative size-8 shrink-0 overflow-hidden rounded-full">
                <ContentImage
                  src={doctorImage}
                  alt=""
                  fill
                  sizes="32px"
                  className="object-cover object-top"
                />
              </span>
              {help.ledBy}
            </p>
          </section>
        </div>
      </div>
      <div className="bg-surface">
        <div className="flex items-center justify-between gap-6 px-12 py-3 text-body-sm text-muted xl:px-page">
          <ul className="flex gap-6">
            <li className="flex items-center gap-2">
              <VideoIcon className="size-4" />
              {facts.video}
            </li>
            <li className="flex items-center gap-2">
              <CalendarIcon className="size-4" />
              {facts.time}
            </li>
          </ul>
          <Link
            href={MARKETING_ROUTES.contact}
            onClick={onNavigate}
            className={`inline-flex items-center gap-2 rounded-sm font-semibold text-orange-700 hover:underline ${FOCUS_CLASSES}`}
          >
            {contact}
          </Link>
        </div>
      </div>
    </>
  );
}
