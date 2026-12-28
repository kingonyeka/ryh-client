import { CloseSquareIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

type DialogHeadingProps = {
  id: string;
  title: string;
  onClose: () => void;
  titleClassName?: string;
};

/** A dialog's title row: the heading and a close button (account deletion, change email). */
export function DialogHeading({ id, title, onClose, titleClassName }: DialogHeadingProps) {
  return (
    <div className="flex items-center justify-between gap-4">
      <h2 id={id} className={cn('text-h1-mobile font-bold text-heading', titleClassName)}>
        {title}
      </h2>
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="-mr-2 flex size-11 shrink-0 press items-center justify-center rounded-md text-muted hover:bg-action-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
      >
        <CloseSquareIcon className="size-6" />
      </button>
    </div>
  );
}
