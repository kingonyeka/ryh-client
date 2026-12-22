import heartImage from '@/assets/portal/heart-pulse.png';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { ContentImage } from '@/components/ui/ContentImage';
import { ArrowRightIcon } from '@/components/ui/icons';

import { checkInDetail, type CheckIn } from '../hooks/useProgram';

/** WJ·01's "Due this week": the week's coaching quiz, for program members (user, 2026-12-22). */
export function CheckInCard({ checkIn }: { checkIn: CheckIn }) {
  return (
    <section
      aria-labelledby="week-check-in"
      className="relative overflow-hidden rounded-lg bg-slate-200 p-6"
    >
      <p className="text-caption font-bold text-heading">Due this week</p>
      <h2 id="week-check-in" className="relative mt-8 text-h3 text-heading md:text-h2">
        Week {checkIn.week} check-in
      </h2>
      <p className="relative mt-1 text-body text-muted">{checkInDetail(checkIn)}</p>
      <ButtonLink href={checkIn.href} size="md" className="relative mt-5">
        Weekly check-in
        <ArrowRightIcon className="size-5" />
      </ButtonLink>
      <div className="absolute top-2 right-2 size-20 md:size-28">
        <ContentImage src={heartImage} alt="" fill sizes="112px" className="object-contain" />
      </div>
    </section>
  );
}
