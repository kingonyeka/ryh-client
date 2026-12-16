import { useId } from 'react';

import { AccordionPanel } from '@/components/ui/Accordion';
import {
  AlertTriangleIcon,
  ChevronDownIcon,
  MicIcon,
  MicOffIcon,
  VideoIcon,
  VideoOffIcon,
} from '@/components/ui/icons';
import { cn } from '@/lib/utils';

import type { DeviceProblem, Devices } from '../hooks/useDevices';
import { useMicLevel } from '../hooks/useMicLevel';

const BARS = 30;

export const CONTROL_CLASSES =
  'flex size-12 press items-center justify-center rounded-md bg-background text-heading shadow-low hover:bg-action-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:bg-disabled disabled:text-on-disabled';

/** The mic and camera buttons on the preview. */
export function PreviewControls({ devices }: { devices: Devices }) {
  const { isMicOn, isCameraOn, hasMic, hasCamera, toggleMic, toggleCamera } = devices;
  return (
    <>
      <button
        type="button"
        aria-label={isMicOn ? 'Mute your mic' : 'Turn your mic on'}
        disabled={!hasMic}
        onClick={toggleMic}
        className={CONTROL_CLASSES}
      >
        {isMicOn ? <MicIcon className="size-5" /> : <MicOffIcon className="size-5" />}
      </button>
      <button
        type="button"
        aria-label={isCameraOn ? 'Turn your camera off' : 'Turn your camera on'}
        disabled={!hasCamera}
        onClick={toggleCamera}
        className={CONTROL_CLASSES}
      >
        {isCameraOn ? <VideoIcon className="size-5" /> : <VideoOffIcon className="size-5" />}
      </button>
    </>
  );
}

/** P2·23: bars that fill as they speak. */
export function MicLevel({ devices }: { devices: Devices }) {
  const level = useMicLevel(devices.isMicOn ? devices.stream : null, BARS);

  return (
    <div className="mt-4">
      <div className="flex items-center gap-4">
        <p className="flex items-center gap-2 text-body-sm font-semibold whitespace-nowrap text-heading">
          <MicIcon className="size-5 text-success-500" />
          Mic level
        </p>
        <div aria-hidden="true" className="flex h-5 min-w-0 flex-1 gap-1">
          {Array.from({ length: BARS }, (_, index) => (
            <span
              key={index}
              className={cn(
                'h-full max-w-2 min-w-0 flex-1 rounded-sm',
                index < level ? 'bg-success-500' : 'bg-slate-200',
              )}
            />
          ))}
        </div>
      </div>
      <p className="mt-2 text-caption text-muted">
        Say &ldquo;Hello Dr. Dieter&rdquo;. The bars should move.
      </p>
    </div>
  );
}

const PROBLEM_TITLES: Record<DeviceProblem, string> = {
  blocked: 'Your browser is blocking your camera and mic',
  missing: "We can't find a camera or mic",
  busy: 'Another app is using your camera or mic',
};

export const problemTitle = (problem: DeviceProblem) => PROBLEM_TITLES[problem];

const FIXES = [
  {
    title: 'Allow access',
    detail:
      'Click the icon to the left of the web address, and set Camera and Microphone to Allow. On iPhone: Settings, then Safari, then Camera and Microphone.',
  },
  {
    title: 'Close other video apps',
    detail: 'Zoom, Teams or FaceTime may be holding your camera. Close them, or plug it in again.',
  },
  {
    title: 'Try again',
    detail: 'Press "Try again" here, or refresh the page. If it still fails, try Chrome or Safari.',
  },
];

type DeviceHelpProps = { isOpen: boolean; onToggle: () => void };

/** P2·23 "Something not working?" */
export function DeviceHelp({ isOpen, onToggle }: DeviceHelpProps) {
  const id = useId();
  return (
    <div className="rounded-lg border border-border bg-background">
      <h2>
        <button
          type="button"
          id={`${id}-button`}
          aria-expanded={isOpen}
          aria-controls={`${id}-panel`}
          onClick={onToggle}
          className="flex w-full items-center gap-4 rounded-lg p-5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-warning-400 text-heading">
            <AlertTriangleIcon className="size-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-body-lg font-bold text-heading">
              Something not working?
            </span>
            <span className="block text-body text-muted">
              Fix camera or mic permissions in 3 quick steps
            </span>
          </span>
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-slate-100">
            <ChevronDownIcon
              className={cn('size-4 motion-safe:transition-transform', isOpen && 'rotate-180')}
            />
          </span>
        </button>
      </h2>
      <AccordionPanel
        id={`${id}-panel`}
        labelledBy={`${id}-button`}
        isOpen={isOpen}
        className="px-5 pb-5"
      >
        <ol className="flex flex-col gap-4 border-t border-border pt-5">
          {FIXES.map(({ title, detail }, index) => (
            <li key={title} className="flex gap-3">
              <span
                aria-hidden="true"
                className="flex size-6 shrink-0 items-center justify-center rounded-full bg-navy-900 text-caption font-bold text-on-brand"
              >
                {index + 1}
              </span>
              <div>
                <p className="text-body font-bold text-heading">{title}</p>
                <p className="text-body-sm text-muted">{detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </AccordionPanel>
    </div>
  );
}
