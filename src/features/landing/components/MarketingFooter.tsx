import Link from 'next/link';

import { Logo } from '@/components/ui/Logo';

import { FOOTER_BLURB, FOOTER_COLUMNS } from '../constants';

import { FooterWordmark } from './FooterWordmark';

/** Footer of every public page (A1, 02–09): brand, link columns and the giant wordmark. */
export function MarketingFooter() {
  return (
    <footer className="shrink-0 overflow-hidden bg-navy-950">
      <div className="mx-auto max-w-360 px-6 pt-16 pb-8 md:px-10 lg:px-20 lg:pt-20 lg:pb-10">
        <div className="flex flex-col gap-12 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex flex-col items-start">
            <Logo className="h-12" />
            <p className="mt-5 max-w-66 text-body-compact text-navy-300">{FOOTER_BLURB}</p>
          </div>
          <div className="flex gap-16">
            <nav aria-label="Footer" className="grid grid-cols-2 gap-x-16 gap-y-10 md:flex">
              {FOOTER_COLUMNS.map(({ heading, links }) => (
                <div key={heading}>
                  <h2 className="text-label text-on-brand">{heading}</h2>
                  <ul className="mt-3 flex flex-col gap-3 text-body-compact">
                    {links.map(({ label, href }) => (
                      <li key={href}>
                        <Link
                          href={href}
                          className="rounded-sm whitespace-nowrap text-navy-300 hover:text-on-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                        >
                          {label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
            {/* TODO(content): social links go here; the empty space keeps the columns where A1
                draws them until the URLs are supplied. */}
            <div className="hidden w-66 lg:block" />
          </div>
        </div>
        <div className="mt-16">
          <FooterWordmark />
        </div>
      </div>
    </footer>
  );
}
