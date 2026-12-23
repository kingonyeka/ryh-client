import heartImage from '@/assets/portal/heart-pulse.png';
import { ContentImage } from '@/components/ui/ContentImage';
import { InfoIcon, PencilIcon, ShieldIcon } from '@/components/ui/icons';
import { formatMonth } from '@/lib/dates';
import { cn } from '@/lib/utils';

import type { ReviewDraft } from '../draft';
import { tagLabel } from '../tags';
import { StarTiles } from './ReviewParts';

type ReviewPreviewProps = {
  draft: ReviewDraft;
  /** "Jane T." */
  name: string;
  visitName: string;
  visitDate: string;
  onEditWords: () => void;
};

const initials = (name: string) =>
  name
    .split(' ')
    .map((part) => part.charAt(0))
    .join('')
    .slice(0, 2)
    .toUpperCase();

/** RV·02's right column: the review as the website would show it, as it's being filled in. */
export function ReviewPreview({
  draft,
  name,
  visitName,
  visitDate,
  onEditWords,
}: ReviewPreviewProps) {
  const comment = draft.comment.trim();
  // "Nov 2026", like the site's reviews.
  const month = formatMonth(visitDate).replace(/^(\w{3})\w*/, '$1');

  return (
    <aside aria-labelledby="preview-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2
          id="preview-title"
          className="flex items-center gap-3 text-body font-semibold text-heading"
        >
          Live preview
          {draft.share && (
            <span className="flex items-center gap-1.5 rounded-sm bg-success-subtle px-2 py-1 text-caption font-medium text-success-strong">
              <span aria-hidden="true" className="size-2 rounded-full bg-success-500" />
              Live
            </span>
          )}
        </h2>
        <button
          type="button"
          onClick={onEditWords}
          className="flex items-center gap-2 rounded-sm text-body font-semibold text-heading hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          <PencilIcon className="size-4" />
          Edit words
        </button>
      </div>
      <div className="relative mt-4 overflow-hidden rounded-lg bg-slate-200 p-6">
        <div className="absolute -top-6 -right-6 size-28">
          <ContentImage src={heartImage} alt="" fill sizes="112px" className="object-contain" />
        </div>
        <figure
          className={cn(
            'relative mt-10 rounded-lg bg-background p-6 shadow-low motion-safe:transition-opacity',
            !draft.share && 'opacity-60',
          )}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <StarTiles rating={draft.rating} />
            <p className="flex items-center gap-1.5 rounded-sm bg-surface px-2.5 py-1 text-caption text-heading">
              <ShieldIcon className="size-4" />
              Verified visit
            </p>
          </div>
          <blockquote className="mt-5 text-body-lg font-medium text-heading">
            {comment ? `“${comment}”` : <span className="text-muted">Your words appear here.</span>}
          </blockquote>
          {draft.tags.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-2">
              {draft.tags.map((tag) => (
                <li
                  key={tag}
                  className="rounded-sm border border-border-field px-2.5 py-1 text-caption font-semibold text-heading"
                >
                  {tagLabel(tag)}
                </li>
              ))}
            </ul>
          )}
          <figcaption className="mt-5 flex items-center gap-3 border-t border-border pt-4">
            <span
              aria-hidden="true"
              className="flex size-10 shrink-0 items-center justify-center rounded-full bg-orange-50 text-body-sm font-semibold text-heading"
            >
              {initials(name)}
            </span>
            <span>
              <span className="block text-body font-semibold text-heading">{name}</span>
              <span className="block text-caption text-muted">
                {visitName} · {month}
              </span>
            </span>
          </figcaption>
        </figure>
        {!draft.share && (
          <p className="relative mt-4 text-center text-caption text-foreground">
            Not shared. Only the care team sees it.
          </p>
        )}
      </div>
      <p className="mt-4 flex gap-2 rounded-lg bg-slate-200 px-4 py-3 text-caption text-foreground">
        <InfoIcon className="mt-0.5 size-4 shrink-0" />
        <span>
          <strong className="font-semibold text-heading">Results vary.</strong> Reviews describe one
          person’s experience and aren’t medical advice.
        </span>
      </p>
    </aside>
  );
}
