import { FOOTER_COPYRIGHT, FOOTER_TAGLINE } from '../constants';

/** The slim navy footer on the assessment and confirmation pages (desktop and tablet only). */
export function SiteFooter() {
  return (
    <footer className="hidden h-20 shrink-0 items-center justify-between gap-4 bg-brand px-8 text-body-sm text-on-brand-muted md:flex lg:px-page">
      <p>{FOOTER_COPYRIGHT}</p>
      <p>{FOOTER_TAGLINE}</p>
    </footer>
  );
}
