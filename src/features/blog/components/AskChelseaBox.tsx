'use client';

import { Button } from '@/components/ui/Button';
import { useChelsea } from '@/features/chelsea';
import { cn } from '@/lib/utils';

import { sendPostStat } from '../api';
import { ARTICLE } from '../content';

import type { Post } from '../schemas';

type AskChelseaBoxProps = {
  slug: string;
  chelsea: NonNullable<Post['askChelsea']>;
  className?: string;
};

/**
 * BL4·02's "Ask Chelsea" box, where the post's Markdown says [[ask-chelsea]]. Opens her chat with
 * the post's own questions, and counts the chat for the team's stats.
 */
export function AskChelseaBox({ slug, chelsea, className }: AskChelseaBoxProps) {
  const { open } = useChelsea();

  function ask() {
    open('home', chelsea.questions);
    // Only a number on the team's dashboard: a failure doesn't concern the reader.
    sendPostStat(slug, 'chat').catch(() => undefined);
  }

  return (
    <aside
      aria-label={ARTICLE.askChelsea.button}
      className={cn(
        'flex flex-col gap-4 rounded-sm border border-border bg-background p-5 sm:flex-row sm:items-center',
        className,
      )}
    >
      <div className="flex flex-1 items-start gap-4">
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-avatar text-label text-on-avatar"
        >
          C
        </span>
        <div>
          <p className="text-body-compact font-semibold text-foreground">
            {chelsea.prompt || ARTICLE.askChelsea.fallbackPrompt}
          </p>
          <p className="mt-1 text-caption text-muted">{ARTICLE.askChelsea.text}</p>
        </div>
      </div>
      <Button
        variant="secondary"
        size="sm"
        onClick={ask}
        className="w-full shrink-0 text-body-compact sm:w-46"
      >
        {ARTICLE.askChelsea.button}
      </Button>
    </aside>
  );
}
