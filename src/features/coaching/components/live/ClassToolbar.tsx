'use client';

import { useState, type ComponentType } from 'react';

import {
  CaptionsIcon,
  ChevronDownIcon,
  DocumentIcon,
  HeartPulseIcon,
  MessageIcon,
  MicIcon,
  MicOffIcon,
  PhoneOffIcon,
  VideoIcon,
  VideoOffIcon,
  type IconProps,
} from '@/components/ui/icons';
import { cn } from '@/lib/utils';

const REACTIONS = ['👏', '👍', '❤️', '😂'] as const;

/** "^": the raised-hand button (MT·06). */
function HandIcon({ className, ...props }: IconProps) {
  return <ChevronDownIcon {...props} className={cn('rotate-180', className)} />;
}

type ToolProps = {
  icon: ComponentType<IconProps>;
  label: string;
  onClick: () => void;
  isOn?: boolean;
  /** Orange: the raised hand. */
  isAccent?: boolean;
  ariaPressed?: boolean;
};

function Tool({
  icon: Icon,
  label,
  onClick,
  isOn = false,
  isAccent = false,
  ariaPressed,
}: ToolProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={ariaPressed}
      className="flex press flex-col items-center gap-1.5 text-caption text-on-brand-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
    >
      <span
        className={cn(
          'flex size-12 items-center justify-center rounded-md',
          isAccent && 'bg-primary text-on-primary',
          !isAccent && isOn && 'bg-background text-heading',
          !isAccent && !isOn && 'bg-navy-800 text-on-brand',
        )}
      >
        <Icon className="size-5" />
      </span>
      {label}
    </button>
  );
}

type ClassToolbarProps = {
  isMicOn: boolean;
  isCameraOn: boolean;
  isHandUp: boolean;
  isChatOpen: boolean;
  isNotesOpen: boolean;
  showCaptions: boolean;
  onMic: () => void;
  onCamera: () => void;
  onHand: () => void;
  onReact: (emoji: string) => void;
  onChat: () => void;
  onNotes: () => void;
  onCaptions: () => void;
};

/** MT·06's controls: mic, camera, hand, reactions, chat, notes and captions. */
export function ClassToolbar(props: ClassToolbarProps) {
  const [isPicking, setIsPicking] = useState(false);
  const { isMicOn, isCameraOn, isHandUp, isChatOpen, isNotesOpen, showCaptions } = props;

  return (
    <div className="relative flex flex-wrap justify-center gap-4">
      <Tool
        icon={isMicOn ? MicIcon : MicOffIcon}
        label={isMicOn ? 'Mute' : 'Unmute'}
        onClick={props.onMic}
      />
      <Tool
        icon={isCameraOn ? VideoIcon : VideoOffIcon}
        label={isCameraOn ? 'Camera' : 'Camera off'}
        onClick={props.onCamera}
      />
      <Tool
        icon={HandIcon}
        label={isHandUp ? 'Lower hand' : 'Raise hand'}
        onClick={props.onHand}
        isAccent={isHandUp}
        ariaPressed={isHandUp}
      />
      <div className="relative">
        <Tool
          icon={HeartPulseIcon}
          label="React"
          onClick={() => setIsPicking((value) => !value)}
          ariaPressed={isPicking}
        />
        {isPicking && (
          <div
            role="group"
            aria-label="Reactions"
            className="absolute bottom-full left-1/2 mb-2 flex -translate-x-1/2 gap-1 rounded-md bg-background p-2 shadow-raised"
          >
            {REACTIONS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                aria-label={`React ${emoji}`}
                onClick={() => {
                  props.onReact(emoji);
                  setIsPicking(false);
                }}
                className="flex size-10 press items-center justify-center rounded-md text-h3 hover:bg-action-hover"
              >
                {emoji}
              </button>
            ))}
          </div>
        )}
      </div>
      <Tool
        icon={MessageIcon}
        label="Chat"
        onClick={props.onChat}
        isOn={isChatOpen}
        ariaPressed={isChatOpen}
      />
      <Tool
        icon={DocumentIcon}
        label="Notes"
        onClick={props.onNotes}
        isOn={isNotesOpen}
        ariaPressed={isNotesOpen}
      />
      <Tool
        icon={CaptionsIcon}
        label="Captions"
        onClick={props.onCaptions}
        isOn={showCaptions}
        ariaPressed={showCaptions}
      />
    </div>
  );
}

/** The red "Leave class". */
export function LeaveButton({ onLeave }: { onLeave: () => void }) {
  return (
    <button
      type="button"
      onClick={onLeave}
      className="flex h-12 press items-center gap-2 rounded-md bg-error-700 px-5 text-body font-semibold text-on-primary hover:bg-error-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
    >
      <PhoneOffIcon className="size-5" />
      Leave class
    </button>
  );
}
