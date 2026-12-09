'use client';

import { useRouter } from 'next/navigation';

import { Button, type ButtonProps } from './Button';
import { ArrowLeftIcon } from './icons';

type HistoryBackButtonProps = Omit<ButtonProps, 'onClick' | 'leadingIcon' | 'variant'> & {
  /** Where to go when there's no page to go back to (opened in a new tab or from a link). */
  fallbackHref: string;
};

/** A secondary "Back" button that returns to the previous page, or to `fallbackHref`. */
export function HistoryBackButton({
  fallbackHref,
  children = 'Back',
  ...props
}: HistoryBackButtonProps) {
  const router = useRouter();

  function handleClick() {
    if (window.history.length > 1) router.back();
    else router.push(fallbackHref);
  }

  return (
    <Button
      variant="secondary"
      leadingIcon={<ArrowLeftIcon className="size-5" />}
      onClick={handleClick}
      {...props}
    >
      {children}
    </Button>
  );
}
