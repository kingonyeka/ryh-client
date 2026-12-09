'use client';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { HistoryBackButton } from '@/components/ui/HistoryBackButton';
import { ArrowRightIcon } from '@/components/ui/icons';

import { INTRO } from '../content';
import { useStartAssessment } from '../hooks/useStartAssessment';

/** P2·01 Back and Start assessment; Start creates (or resumes) the assessment. */
export function IntroActions() {
  const start = useStartAssessment();

  return (
    <div className="mt-3 border-t border-border pt-6">
      {start.isError && (
        <Alert tone="error" title="We couldn't start your assessment" className="mb-6">
          Please check your connection and try again.
        </Alert>
      )}
      <div className="flex flex-col items-start gap-3 md:flex-row md:items-center md:justify-between">
        <HistoryBackButton fallbackHref="/" size="md" className="px-8" />
        <Button
          size="md"
          className="w-full px-8 md:w-auto"
          isLoading={start.isPending}
          loadingLabel="Starting your assessment…"
          onClick={() => start.mutate()}
        >
          {INTRO.start}
          <ArrowRightIcon className="size-5" />
        </Button>
      </div>
    </div>
  );
}
