import { cn } from '@/lib/utils';

import { CHELSEA_NAME } from '../content';

const SIZE_CLASSES = {
  /** Beside a bubble. */
  sm: 'size-6 text-eyebrow',
  /** The conversation header and the teasers. */
  md: 'size-9 text-label',
  /** The chat's Home header. */
  lg: 'size-10 text-label',
} as const;

const TONE_CLASSES = {
  chelsea: 'bg-orange-500 text-on-primary',
  team: 'bg-navy-700 text-on-brand',
  /** The teasers: a soft circle on the white card (CW·01, CW·08). */
  soft: 'bg-avatar text-orange-800',
} as const;

type ChatAvatarProps = {
  /** Whose initial to show; Chelsea's by default. */
  name?: string | null;
  size?: keyof typeof SIZE_CLASSES;
  tone?: keyof typeof TONE_CLASSES;
  className?: string;
};

/** A round initial ("C" for Chelsea, "R" for Rae). Decorative: the name is shown or announced. */
export function ChatAvatar({ name, size = 'sm', tone = 'chelsea', className }: ChatAvatarProps) {
  const initial = (name ?? CHELSEA_NAME).trim().charAt(0).toUpperCase();
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full font-bold',
        SIZE_CLASSES[size],
        TONE_CLASSES[tone],
        className,
      )}
    >
      {initial}
    </span>
  );
}
