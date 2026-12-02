import { cn } from '@/lib/utils';

type AvatarProps = {
  fullName: string;
  className?: string;
};

/** First letter of the member's name in a circle. Decorative: the name is shown or announced. */
export function Avatar({ fullName, className }: AvatarProps) {
  const initial = fullName.trim().charAt(0).toUpperCase();

  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex size-8 shrink-0 items-center justify-center rounded-full bg-avatar text-label font-bold text-on-avatar',
        className,
      )}
    >
      {initial || '?'}
    </span>
  );
}
