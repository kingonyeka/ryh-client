'use client';

import type { ComponentType } from 'react';

import { ChipButton } from '@/components/ui/ChipButton';
import { MessageIcon, UserIcon, UsersIcon, VideoIcon, type IconProps } from '@/components/ui/icons';
import { SelectField } from '@/components/ui/SelectField';
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';
import { cn } from '@/lib/utils';

import type { TargetField } from '../hooks/useNoteTargets';
import type { NoteKind } from '../types';

const KINDS: { kind: NoteKind; label: string; icon: ComponentType<IconProps> }[] = [
  { kind: 'lesson', label: 'Course lesson', icon: VideoIcon },
  { kind: 'consultation', label: 'Consultation', icon: MessageIcon },
  { kind: 'class', label: 'Coaching class', icon: UsersIcon },
  { kind: 'personal', label: 'Just for me', icon: UserIcon },
];

type KindChipsProps = {
  kind: NoteKind;
  hasClasses: boolean;
  onChange: (kind: NoteKind) => void;
};

/** "What is this note about?" */
export function KindChips({ kind, hasClasses, onChange }: KindChipsProps) {
  return (
    <fieldset>
      <legend className="text-body-sm font-bold text-heading">What is this note about?</legend>
      <div className="mt-4 flex flex-wrap gap-2">
        {KINDS.filter((item) => item.kind !== 'class' || hasClasses).map(
          ({ kind: value, label, icon: Icon }) => (
            <ChipButton
              key={value}
              isSelected={kind === value}
              onClick={() => onChange(value)}
              className={cn(
                'gap-2 font-semibold',
                kind === value && 'border-accent bg-accent-subtle text-accent',
              )}
            >
              <Icon className="size-5" />
              {label}
            </ChipButton>
          ),
        )}
      </div>
    </fieldset>
  );
}

/** "Which consultation?": the list, or why there isn't one. */
export function TargetSelect({ field }: { field: TargetField }) {
  if (field.isLoading) {
    return (
      <SkeletonGroup label={`Loading: ${field.label}`}>
        <Skeleton className="h-5 w-36 rounded-sm" />
        <Skeleton className="mt-4 h-12 w-full" />
      </SkeletonGroup>
    );
  }
  if (field.hasFailed) {
    return (
      <p role="alert" className="text-body-sm text-muted">
        We couldn&apos;t load this list.{' '}
        <button
          type="button"
          onClick={field.retry}
          className="rounded-sm font-bold text-heading underline focus-visible:outline-2 focus-visible:outline-focus"
        >
          Try again
        </button>
      </p>
    );
  }
  if (field.options.length === 0) {
    return <p className="text-body-sm text-muted">{field.emptyText}</p>;
  }
  return (
    <SelectField
      label={field.label}
      options={field.options}
      value={field.value ?? ''}
      onChange={(event) => field.onChange(event.target.value)}
      labelClassName="pb-2 text-body-sm"
      selectClassName="truncate"
    />
  );
}
