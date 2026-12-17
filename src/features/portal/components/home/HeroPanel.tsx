import type { ReactNode } from 'react';

import doctorPhoto from '@/assets/marketing/about/dr-dieter.jpg';
import { ContentImage } from '@/components/ui/ContentImage';
import { tourTarget, type TourTarget } from '@/features/tour';

type HeroPanelProps = {
  /** Id of the panel's heading. */
  labelledBy: string;
  /** The plate on the photo: "Dr. Dieter", "Lead physician". */
  caption?: { name: string; detail: string };
  /** Lit up by the product tour. */
  target?: TourTarget;
  children: ReactNode;
};

/** D·01–D·03's navy card: what's next on the left, Dr. Dieter on the right when there's room. */
export function HeroPanel({ labelledBy, caption, target, children }: HeroPanelProps) {
  return (
    <section
      aria-labelledby={labelledBy}
      {...(target && tourTarget(target))}
      className="@container min-w-0 rounded-lg bg-brand-deep"
    >
      <div className="flex h-full min-w-0 gap-8 p-6 @xl:p-8">
        <div className="flex min-w-0 flex-1 flex-col items-start justify-center">{children}</div>
        <div className="relative hidden min-h-80 w-58 shrink-0 self-stretch overflow-hidden rounded-lg @xl:block">
          <ContentImage
            src={doctorPhoto}
            alt="Dr. Dieter in navy scrubs, smiling with his arms folded"
            fill
            sizes="232px"
            className="object-cover object-top"
          />
          {caption && (
            <p className="absolute bottom-2 left-2 rounded-lg bg-brand-deep px-3 py-2 text-on-brand">
              <span className="block text-label">{caption.name}</span>
              <span className="block text-caption">{caption.detail}</span>
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
