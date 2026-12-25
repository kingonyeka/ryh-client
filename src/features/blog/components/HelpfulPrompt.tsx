'use client';

import { useMutation } from '@tanstack/react-query';

import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/ToastProvider';
import { cn } from '@/lib/utils';

import { sendFeedback } from '../api';
import { ARTICLE } from '../content';

/** BL4·02's "Was this helpful?": one answer, then thanks in its place. */
export function HelpfulPrompt({ slug, className }: { slug: string; className?: string }) {
  const toast = useToast();
  const feedback = useMutation({
    mutationFn: (helpful: boolean) => sendFeedback(slug, helpful),
    onError: () => toast.show({ title: ARTICLE.helpful.failed }),
  });

  return (
    <div
      className={cn(
        'flex flex-col gap-4 rounded-sm bg-surface p-5 sm:flex-row sm:items-center sm:justify-between',
        className,
      )}
    >
      {feedback.isSuccess ? (
        <p role="status" className="text-body-compact font-semibold text-foreground">
          {ARTICLE.helpful.thanks}
        </p>
      ) : (
        <>
          <p id={`helpful-${slug}`} className="text-body-compact font-semibold text-foreground">
            {ARTICLE.helpful.question}
          </p>
          <div role="group" aria-labelledby={`helpful-${slug}`} className="flex gap-3">
            <Button
              variant="secondary"
              size="sm"
              disabled={feedback.isPending}
              onClick={() => feedback.mutate(true)}
              className="w-full text-body-compact sm:w-46"
            >
              {ARTICLE.helpful.yes}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={feedback.isPending}
              onClick={() => feedback.mutate(false)}
              className="w-full text-body-compact sm:w-46"
            >
              {ARTICLE.helpful.no}
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
