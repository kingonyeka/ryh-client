'use client';

import { Button } from '@/components/ui/Button';

type BlogErrorProps = {
  copy: { title: string; text: string; retry: string };
  onRetry: () => void;
};

/** The journal or a post couldn't be loaded (not drawn): what happened, and Try again. */
export function BlogError({ copy, onRetry }: BlogErrorProps) {
  return (
    <main className="flex flex-1 items-center justify-center bg-surface px-6 py-24 md:px-10 lg:px-page">
      <div role="alert" className="max-w-120 text-center">
        <h1 className="text-h2 text-foreground">{copy.title}</h1>
        <p className="mt-3 text-body-md text-muted">{copy.text}</p>
        <Button size="md" className="mt-8 px-6" onClick={onRetry}>
          {copy.retry}
        </Button>
      </div>
    </main>
  );
}
