import Image from 'next/image';

import completePhoto from '@/assets/portal/complete-course.jpg';
import masterclassPhoto from '@/assets/portal/masterclass.jpg';
import strengthPhoto from '@/assets/marketing/courses/watch-free.jpg';
import { ContentImage } from '@/components/ui/ContentImage';
import { cn } from '@/lib/utils';

import type { CourseCard } from '../schemas';

/** Course pictures we can show from their own host (next.config.ts → images.remotePatterns). */
const ALLOWED_HOSTS = new Set(['i.vimeocdn.com']);

// Staff can give a course any picture address: anything else gets one of our photos.
const FALLBACKS = { self_paced: completePhoto, short: masterclassPhoto, mini: strengthPhoto };

/** The address if next/image may load it, else undefined (use a local photo). */
export function allowedImageUrl(url: string | null | undefined) {
  if (!url) return undefined;
  try {
    const { protocol, hostname } = new URL(url);
    return protocol === 'https:' && ALLOWED_HOSTS.has(hostname) ? url : undefined;
  } catch {
    return undefined;
  }
}

type CourseImageProps = {
  course: Pick<CourseCard, 'kind' | 'thumbnailUrl'>;
  sizes: string;
  className?: string;
  priority?: boolean;
};

/** A course's picture, filling its positioned parent (decorative: the title is beside it). */
export function CourseImage({ course, sizes, className, priority }: CourseImageProps) {
  const remote = allowedImageUrl(course.thumbnailUrl);
  const classes = cn('object-cover', className);
  if (remote) {
    return <Image src={remote} alt="" fill sizes={sizes} className={classes} priority={priority} />;
  }
  const photo = FALLBACKS[course.kind as keyof typeof FALLBACKS] ?? completePhoto;
  return (
    <ContentImage src={photo} alt="" fill sizes={sizes} className={classes} priority={priority} />
  );
}
