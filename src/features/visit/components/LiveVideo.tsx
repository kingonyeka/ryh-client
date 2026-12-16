'use client';

import { useEffect, useRef } from 'react';

import { MicIcon, MicOffIcon, VideoOffIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

import { setSpeaker } from '../test-sound';

type LiveVideoProps = {
  track: MediaStreamTrack;
  /** Your own picture, the way a mirror shows it. */
  isMirrored?: boolean;
  label: string;
  className?: string;
};

/** A camera track, live. Always silent: sound has its own element (LiveAudio). */
export function LiveVideo({ track, isMirrored = false, label, className }: LiveVideoProps) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (ref.current) ref.current.srcObject = new MediaStream([track]);
  }, [track]);

  return (
    <video
      ref={ref}
      aria-label={label}
      autoPlay
      muted
      playsInline
      className={cn(
        'absolute inset-0 size-full object-cover',
        isMirrored && '-scale-x-100',
        className,
      )}
    />
  );
}

/** Dr. Dieter's voice, through the speaker they chose. */
export function LiveAudio({ track, speakerId }: { track: MediaStreamTrack; speakerId?: string }) {
  const ref = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const audio = ref.current;
    // istanbul ignore next -- the ref is always set once mounted.
    if (!audio) return;
    setSpeaker(audio, speakerId);
    audio.srcObject = new MediaStream([track]);
  }, [track, speakerId]);

  // Its captions come from the AI notetaker, over the picture (CallScreen).
  return <audio ref={ref} autoPlay />;
}

type SelfViewProps = {
  /** None while the camera is off. */
  track?: MediaStreamTrack;
  isMicOn: boolean;
  name: string;
  className?: string;
};

/** Your own picture with your name and mic, or a note that the camera is off. */
export function SelfView({ track, isMicOn, name, className }: SelfViewProps) {
  return (
    <div className={cn('relative overflow-hidden bg-navy-800', className)}>
      {track ? (
        <LiveVideo track={track} isMirrored label="You" />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-on-brand">
          <VideoOffIcon className="size-6" />
          <p className="text-body-sm font-semibold">Camera off</p>
        </div>
      )}
      <NameTag name={name} isMicOn={isMicOn} className="absolute bottom-2 left-2" />
    </div>
  );
}

type NameTagProps = { name: string; isMicOn: boolean; className?: string };

/** "You · Tolu", with the mic in green while it's on. */
export function NameTag({ name, isMicOn, className }: NameTagProps) {
  const Icon = isMicOn ? MicIcon : MicOffIcon;
  return (
    <p
      className={cn(
        'flex items-center gap-2 rounded-md bg-navy-950 py-1 pr-3 pl-1 text-caption font-semibold text-on-brand',
        className,
      )}
    >
      <span
        className={cn(
          'flex size-6 items-center justify-center rounded-full',
          isMicOn ? 'bg-success-800' : 'bg-error-600',
        )}
      >
        <Icon className="size-4" />
      </span>
      {name}
      <span className="sr-only">, mic {isMicOn ? 'on' : 'off'}</span>
    </p>
  );
}
