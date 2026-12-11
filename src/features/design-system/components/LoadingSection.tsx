import { Button } from '@/components/ui/Button';
import { Skeleton, SkeletonGroup, SkeletonText } from '@/components/ui/Skeleton';

import { PreviewSection } from './PreviewSection';

/** The loading standard and the pressed feedback, as they look in the app. */
export function LoadingSection() {
  return (
    <PreviewSection
      id="loading"
      title="Loading and motion"
      description="Anything that can't show straight away shimmers in the shape of what's coming: a light band sweeps across each block. It fades in after 0.15s, so quick loads never flash it. Buttons shrink slightly while pressed."
    >
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-lg bg-surface p-6">
          <h3 className="text-title text-heading">On the page</h3>
          <SkeletonGroup label="Example: page skeleton" className="mt-4">
            <Skeleton tone="page" className="h-8 w-3/4" />
            <SkeletonText tone="page" lines={3} className="mt-4" />
          </SkeletonGroup>
        </div>
        <div className="rounded-lg border border-border bg-background p-6">
          <h3 className="text-title text-heading">On a card</h3>
          <SkeletonGroup label="Example: card skeleton" className="mt-4 flex items-center gap-4">
            <Skeleton className="size-12 shrink-0 rounded-full" />
            <div className="flex-1">
              <Skeleton className="h-5 w-1/2 rounded-sm" />
              <Skeleton className="mt-2 h-4 w-4/5 rounded-sm" />
            </div>
          </SkeletonGroup>
          <Skeleton className="mt-4 h-12 w-full" />
        </div>
        <div className="rounded-lg bg-brand-deep p-6">
          <h3 className="text-title text-on-brand">On navy</h3>
          <SkeletonGroup label="Example: navy skeleton" className="mt-4">
            <Skeleton tone="brand" className="h-8 w-2/3" />
            <SkeletonText tone="brand" lines={2} className="mt-4" />
          </SkeletonGroup>
        </div>
      </div>
      <div className="flex flex-wrap gap-4">
        <Button size="md">Press and hold me</Button>
        <Button size="md" variant="secondary">
          Secondary
        </Button>
      </div>
    </PreviewSection>
  );
}
