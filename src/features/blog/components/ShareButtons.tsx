'use client';

import { useId } from 'react';

import { LinkIcon, MailIcon, SendIcon } from '@/components/ui/icons';
import { useToast } from '@/components/ui/ToastProvider';

import { ARTICLE } from '../content';

const BUTTON =
  'flex size-10 press items-center justify-center rounded-sm border border-border bg-background text-foreground hover:bg-action-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

/**
 * BL4·02's share buttons: the device's share sheet (copying the link where there is none), an
 * email with the link, and copy the link. The address is read when clicked, so it's always the
 * page's own.
 */
export function ShareButtons({ title, className }: { title: string; className?: string }) {
  const toast = useToast();
  // The page shows it twice (the side column on desktop, under the article below that).
  const headingId = useId();

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.show({ title: ARTICLE.linkCopied });
    } catch {
      toast.show({ title: ARTICLE.copyFailed });
    }
  }

  async function share() {
    if (typeof navigator.share !== 'function') return copyLink();
    try {
      await navigator.share({ title, url: window.location.href });
    } catch {
      // Closing the share sheet is a choice, not a failure.
    }
  }

  function email() {
    const subject = encodeURIComponent(ARTICLE.shareSubject(title));
    const body = encodeURIComponent(window.location.href);
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  }

  return (
    <section aria-labelledby={headingId} className={className}>
      <h2 id={headingId} className="text-eyebrow text-foreground uppercase">
        {ARTICLE.share}
      </h2>
      <div className="mt-3 flex gap-2">
        <button type="button" aria-label={ARTICLE.shareSheet} onClick={share} className={BUTTON}>
          <SendIcon className="size-4" />
        </button>
        <button type="button" aria-label={ARTICLE.shareEmail} onClick={email} className={BUTTON}>
          <MailIcon className="size-4" />
        </button>
        <button type="button" aria-label={ARTICLE.copyLink} onClick={copyLink} className={BUTTON}>
          <LinkIcon className="size-4" />
        </button>
      </div>
    </section>
  );
}
