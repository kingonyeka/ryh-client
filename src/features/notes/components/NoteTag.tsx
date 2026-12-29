import Link from 'next/link';

import { DocumentIcon, PlaySquareIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

import { SOURCE_STYLES } from '../note-style';
import type { MyNote } from '../types';

const TAG_CLASSES =
  'inline-flex h-6 items-center justify-center gap-1 rounded-sm text-eyebrow font-bold';

type NoteTagProps = { note: Pick<MyNote, 'moment' | 'source'>; className?: string };

/** The moment in the video, which opens it there, or a plain "Note". */
export function NoteTag({ note, className }: NoteTagProps) {
  if (!note.moment) {
    return (
      <span className={cn(TAG_CLASSES, 'bg-navy-50 text-navy-800', className)}>
        <DocumentIcon className="size-3.5" />
        Note
      </span>
    );
  }
  return (
    <Link
      href={note.moment.href}
      // "Go to 0:42" beside it is the same link, so this one is for the mouse only.
      aria-hidden="true"
      tabIndex={-1}
      className={cn(TAG_CLASSES, 'press', SOURCE_STYLES[note.source].colours, className)}
    >
      <PlaySquareIcon className="size-3.5" />
      {note.moment.label}
    </Link>
  );
}
