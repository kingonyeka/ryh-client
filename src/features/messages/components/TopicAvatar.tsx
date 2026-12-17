import doctorPhoto from '@/assets/marketing/about/dr-dieter.jpg';
import { ContentImage } from '@/components/ui/ContentImage';
import { HeartPulseIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

import { topicView } from '../topics';

export function DoctorPhoto({ className }: { className?: string }) {
  return (
    <ContentImage
      src={doctorPhoto}
      alt=""
      sizes="44px"
      className={cn('shrink-0 rounded-full object-cover object-top', className)}
    />
  );
}

/** Who a conversation is with: Dr. Dieter's photo, or its topic's icon. */
export function TopicAvatar({ topic }: { topic: string }) {
  const { icon: Icon, tile } = topicView({ topic });
  if (!Icon) return <DoctorPhoto className="size-11" />;
  return (
    <span
      aria-hidden="true"
      className={cn('flex size-11 shrink-0 items-center justify-center rounded-full', tile)}
    >
      <Icon />
    </span>
  );
}

/** Beside a reply: Dr. Dieter's photo on Dr. Dieter's own, a heart on the rest of the team's. */
export function AuthorAvatar({ name }: { name?: string | null }) {
  if (name?.includes('Dieter')) return <DoctorPhoto className="size-8" />;
  return (
    <span
      aria-hidden="true"
      className="flex size-8 shrink-0 items-center justify-center rounded-full bg-orange-100 text-orange-700"
    >
      <HeartPulseIcon className="size-4" />
    </span>
  );
}
