'use client';

import type { ComponentType } from 'react';

import {
  CaptionsIcon,
  ClockIcon,
  DocumentIcon,
  LockIcon,
  MessageIcon,
  MicIcon,
  MicOffIcon,
  PhoneOffIcon,
  SignalIcon,
  VideoIcon,
  VideoOffIcon,
  type IconProps,
} from '@/components/ui/icons';
import { Logo } from '@/components/ui/Logo';
import { formatCountdown } from '@/hooks/useCountdown';
import { cn } from '@/lib/utils';

import type { CallState } from '../call';
import { useElapsed } from '../hooks/useElapsed';

const FOCUS_CLASSES =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

type CallHeaderProps = {
  state: CallState;
  visitName: string;
  doctorName: string;
  minutes: number;
};

/** P2·27: the visit, how long it has run, and whether it's recorded. */
export function CallHeader({ state, visitName, doctorName, minutes }: CallHeaderProps) {
  const elapsed = useElapsed(state.joinedAt);
  const isWeak = state.isConnectionWeak || state.status === 'reconnecting';
  const notes = [
    state.recording === 'on' && 'Recording',
    state.isTranscribing && 'AI notes on',
  ].filter(Boolean);

  return (
    <header className="flex h-16 shrink-0 items-center justify-between gap-4 px-4 md:h-20 md:px-8">
      <div className="flex min-w-0 items-center gap-4">
        <Logo className="hidden h-9 md:block" />
        <div className="min-w-0 md:border-l md:border-on-brand/20 md:pl-4">
          <p className="truncate text-body font-bold">{visitName}</p>
          <p className="truncate text-caption text-on-brand-muted">
            with {doctorName} · {minutes} min
          </p>
        </div>
      </div>
      <p className="flex items-center gap-2 rounded-md bg-navy-950 px-3 py-2 text-body font-bold tabular-nums">
        <ClockIcon className="size-4" />
        <span className="sr-only">Time so far</span>
        {formatCountdown(elapsed)}
      </p>
      <div className="flex items-center justify-end gap-2 md:gap-3">
        <p
          role="status"
          className={cn(
            'flex items-center gap-2 rounded-md bg-navy-950 px-3 py-2 text-body-sm font-semibold',
            notes.length === 0 && 'sr-only',
          )}
        >
          {state.recording === 'on' && (
            <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-primary" />
          )}
          <span className="max-md:sr-only">{notes.join(' · ')}</span>
        </p>
        <p
          className={cn(
            'flex items-center gap-2 rounded-md px-3 py-2 text-body-sm font-semibold',
            isWeak ? 'bg-error-600' : 'bg-navy-950',
          )}
        >
          <SignalIcon className={cn('size-4', !isWeak && 'text-success-300')} />
          <span className="max-lg:sr-only">{isWeak ? 'Weak connection' : 'Good connection'}</span>
        </p>
      </div>
    </header>
  );
}

type ToggleProps = {
  icon: ComponentType<IconProps>;
  label: string;
  /** What it does, when the label alone doesn't say. */
  action?: string;
  onClick: () => void;
  isActive?: boolean;
  /** Opens a panel: whether it's open. */
  isExpanded?: boolean;
  disabled?: boolean;
};

function Toggle({
  icon: Icon,
  label,
  action,
  onClick,
  isActive = false,
  isExpanded,
  disabled,
}: ToggleProps) {
  return (
    <button
      type="button"
      aria-label={action}
      aria-expanded={isExpanded}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'group flex press flex-col items-center gap-1.5 rounded-md text-caption text-on-brand-muted disabled:opacity-50',
        FOCUS_CLASSES,
      )}
    >
      <span
        className={cn(
          'flex size-12 items-center justify-center rounded-md md:size-14',
          isActive
            ? 'bg-background text-heading'
            : 'bg-navy-950 text-on-brand group-enabled:group-hover:bg-navy-800',
        )}
      >
        <Icon className="size-5" />
      </span>
      {label}
    </button>
  );
}

/** The panels beside the call: one at a time. */
export type CallPanelName = 'questions' | 'notes';

type CallToolbarProps = {
  state: CallState;
  reference?: string | null;
  /** A recording they didn't agree to: the camera and mic can't go on. */
  isHeld: boolean;
  panel: CallPanelName | undefined;
  /** Dr. Dieter's questions still to answer. */
  unanswered: number;
  hasCaptions: boolean;
  onMic: () => void;
  onCamera: () => void;
  /** Opens it, or closes it when it's open. */
  onPanel: (name: CallPanelName) => void;
  onCaptions: () => void;
  onLeave: () => void;
};

/** P2·27: mute, camera, questions, notes, captions and leave. */
export function CallToolbar({
  state,
  reference,
  isHeld,
  panel,
  unanswered,
  hasCaptions,
  onMic,
  onCamera,
  onPanel,
  onCaptions,
  onLeave,
}: CallToolbarProps) {
  const isAway = state.status === 'reconnecting';

  return (
    <div className="flex shrink-0 items-center justify-between gap-3 px-4 py-3 md:px-8 md:py-4">
      <div className="hidden flex-1 items-center gap-3 xl:flex">
        <span className="flex size-10 items-center justify-center rounded-md bg-navy-950">
          <LockIcon className="size-5" />
        </span>
        <div>
          <p className="text-body-sm font-semibold">Private &amp; encrypted</p>
          {reference && <p className="text-caption text-on-brand-muted">Ref {reference}</p>}
        </div>
      </div>
      <div
        role="toolbar"
        aria-label="Call controls"
        className="flex min-w-0 flex-1 flex-wrap items-start gap-x-1 gap-y-2 sm:gap-x-2 md:justify-center md:gap-x-4"
      >
        <Toggle
          icon={state.isMicOn ? MicIcon : MicOffIcon}
          label={state.isMicOn ? 'Mute' : 'Unmute'}
          isActive={!state.isMicOn}
          disabled={isHeld || isAway}
          onClick={onMic}
        />
        <Toggle
          icon={state.isCameraOn ? VideoIcon : VideoOffIcon}
          label="Camera"
          action={state.isCameraOn ? 'Turn camera off' : 'Turn camera on'}
          isActive={!state.isCameraOn}
          disabled={isHeld || isAway}
          onClick={onCamera}
        />
        <button
          type="button"
          aria-expanded={panel === 'questions'}
          aria-label={
            unanswered > 0 ? `Questions, ${unanswered} from Dr. Dieter to answer` : 'Ask a question'
          }
          onClick={() => onPanel('questions')}
          className={cn(
            'relative flex h-12 press items-center gap-2 rounded-md px-4 text-body font-bold md:h-14 md:px-6',
            panel === 'questions'
              ? 'bg-background text-heading'
              : 'bg-primary text-on-primary hover:bg-primary-hover',
            FOCUS_CLASSES,
          )}
        >
          <MessageIcon className="size-5" />
          <span className="max-md:hidden">Ask a question</span>
          {unanswered > 0 && (
            <span className="absolute -top-2 -right-2 flex size-6 items-center justify-center rounded-full bg-warning-400 text-caption font-bold text-foreground">
              {unanswered}
            </span>
          )}
        </button>
        <Toggle
          icon={DocumentIcon}
          label="Notes"
          isActive={panel === 'notes'}
          isExpanded={panel === 'notes'}
          onClick={() => onPanel('notes')}
        />
        {state.isTranscribing && (
          <Toggle
            icon={CaptionsIcon}
            label="Captions"
            isActive={hasCaptions}
            onClick={onCaptions}
          />
        )}
      </div>
      <div className="flex justify-end xl:flex-1">
        <button
          type="button"
          onClick={onLeave}
          className={cn(
            'flex h-12 press items-center gap-2 rounded-md bg-error-600 px-4 text-body font-bold text-on-brand hover:bg-error-700 md:h-14 md:px-6',
            FOCUS_CLASSES,
          )}
        >
          <PhoneOffIcon className="size-5" />
          <span className="max-md:sr-only">Leave</span>
        </button>
      </div>
    </div>
  );
}
