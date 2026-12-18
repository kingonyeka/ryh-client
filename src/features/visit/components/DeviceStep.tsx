'use client';

import { useState } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import {
  ArrowLeftIcon,
  CheckCircleIcon,
  PlayCircleIcon,
  VideoIcon,
  VideoOffIcon,
} from '@/components/ui/icons';
import { SelectField, type SelectOption } from '@/components/ui/SelectField';
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';

import type { Devices } from '../hooks/useDevices';
import type { VisitRoom } from '../schemas';
import { playTestSound } from '../test-sound';
import { DeviceHelp, MicLevel, PreviewControls, problemTitle } from './DeviceParts';
import { SelfView } from './LiveVideo';
import { StepChip, VisitFrame } from './VisitFrame';

/** Browsers hide the names until access is allowed. */
const options = (devices: MediaDeviceInfo[], name: string): SelectOption[] =>
  devices.map(({ deviceId, label }, index) => ({
    value: deviceId,
    label: label || `${name} ${index + 1}`,
  }));

/** Camera, microphone and speaker, and a test sound (also the class lobby's, MT·05). */
export function Pickers({ devices }: { devices: Devices }) {
  const { cameras, mics, speakers, cameraId, micId, speakerId } = devices;
  const [hasNoSound, setHasNoSound] = useState(false);

  return (
    <div className="flex flex-col gap-4">
      {cameras.length > 0 && (
        <SelectField
          label="Camera"
          options={options(cameras, 'Camera')}
          value={cameraId ?? ''}
          placeholder="Choose a camera"
          onChange={(event) => devices.chooseCamera(event.target.value)}
        />
      )}
      {mics.length > 0 && (
        <SelectField
          label="Microphone"
          options={options(mics, 'Microphone')}
          value={micId ?? ''}
          placeholder="Choose a microphone"
          onChange={(event) => devices.chooseMic(event.target.value)}
        />
      )}
      {/* Safari and Firefox don't list speakers: sound goes to the computer's own choice. */}
      {speakers.length > 0 && (
        <SelectField
          label="Speaker"
          options={options(speakers, 'Speaker')}
          value={speakerId ?? speakers[0]?.deviceId}
          onChange={(event) => devices.chooseSpeaker(event.target.value)}
        />
      )}
      <div>
        <Button
          variant="tertiary"
          size="sm"
          className="px-0"
          onClick={() => {
            playTestSound(speakerId).then(
              () => setHasNoSound(false),
              () => setHasNoSound(true),
            );
          }}
        >
          <PlayCircleIcon className="size-5" />
          Play a test sound
        </Button>
        {hasNoSound && (
          <p role="alert" className="text-caption text-error-field">
            We couldn&apos;t play it. Try another speaker.
          </p>
        )}
      </div>
    </div>
  );
}

type DeviceStepProps = {
  room: VisitRoom;
  firstName: string;
  devices: Devices;
  onBack: () => void;
  onReady: () => void;
  isCheckingIn: boolean;
  /** Checking in failed. */
  error?: string;
};

/** P2·23: the camera, mic and speaker before the waiting room. */
export function DeviceStep({
  room,
  firstName,
  devices,
  onBack,
  onReady,
  isCheckingIn,
  error,
}: DeviceStepProps) {
  const { stream, problem, isAsking, isCameraOn, isMicOn, hasCamera, hasMic } = devices;
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const isLoading = !stream && !problem;
  const isAllGood = hasCamera && hasMic && isCameraOn && isMicOn;

  return (
    <VisitFrame step={1} startsAt={room.startsAt}>
      <StepChip step={1} note="about 30 seconds" />
      <h1 className="mt-4 text-h2 text-heading md:text-h1">Check your camera and mic</h1>
      <p className="mt-2 text-body-lg text-muted">
        Make sure {room.clinician.name} can see and hear you clearly.
      </p>

      {room.admitted && (
        <Alert tone="info" title={`${room.clinician.name} is ready for you`} className="mt-6">
          Choose &ldquo;Looks good&rdquo; to go in.
        </Alert>
      )}
      <div className="mt-6 grid gap-6 rounded-lg border border-border bg-background p-4 md:p-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-8">
        <div className="min-w-0">
          {isLoading ? (
            <SkeletonGroup label="Waiting for your camera and mic">
              <Skeleton className="aspect-4/3 w-full md:aspect-14/9" />
              <p className="mt-4 text-body text-muted">
                Your browser is asking to use your camera and mic. Choose Allow.
              </p>
            </SkeletonGroup>
          ) : (
            <>
              <div className="relative">
                <SelfView
                  track={isCameraOn ? stream?.getVideoTracks()[0] : undefined}
                  isMicOn={isMicOn}
                  name={`You · ${firstName}`}
                  className="aspect-4/3 w-full rounded-md md:aspect-14/9"
                />
                <p className="absolute top-3 right-3 flex items-center gap-2 rounded-md bg-background px-3 py-1.5 text-body-sm text-success-800">
                  {isCameraOn ? (
                    <VideoIcon className="size-4" />
                  ) : (
                    <VideoOffIcon className="size-4 text-muted" />
                  )}
                  {isCameraOn ? 'Camera on' : <span className="text-muted">Camera off</span>}
                </p>
                <div className="absolute inset-x-0 bottom-12 flex justify-center gap-3 md:bottom-4">
                  <PreviewControls devices={devices} />
                </div>
              </div>
              {hasMic && <MicLevel devices={devices} />}
            </>
          )}
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          {problem && (
            <Alert tone="warning" title={problemTitle(problem)}>
              You can still join, but {room.clinician.name} won&apos;t see or hear you.
              <Button
                variant="secondary"
                size="sm"
                className="mt-3 flex"
                isLoading={isAsking}
                loadingLabel="Trying your camera and mic…"
                onClick={() => void devices.open()}
              >
                Try again
              </Button>
            </Alert>
          )}
          {stream && !hasCamera && (
            <Alert tone="warning" title="No camera found">
              {room.clinician.name} will hear you but not see you.
            </Alert>
          )}
          {!isLoading && <Pickers devices={devices} />}
          {isAllGood && (
            <p
              role="status"
              className="flex items-center gap-3 rounded-md bg-success-25 px-4 py-3 text-body-sm font-bold text-heading"
            >
              <CheckCircleIcon className="size-5 text-success-500" />
              Your camera and mic are on
            </p>
          )}
        </div>
      </div>

      <div className="mt-6">
        <DeviceHelp
          isOpen={isHelpOpen || problem !== undefined}
          onToggle={() => setIsHelpOpen(!isHelpOpen)}
        />
      </div>

      {error && (
        <Alert tone="error" title="We couldn't bring you into the waiting room" className="mt-6">
          {error}
        </Alert>
      )}
      <div className="mt-6 flex flex-col-reverse gap-3 md:flex-row md:justify-between">
        <Button variant="secondary" size="md" className="px-6" onClick={onBack}>
          <ArrowLeftIcon className="size-5" />
          Back
        </Button>
        <Button
          className="px-8"
          disabled={isLoading}
          isLoading={isCheckingIn}
          loadingLabel="Bringing you into the waiting room…"
          onClick={onReady}
        >
          <CheckCircleIcon className="size-5" />
          {problem ? 'Continue anyway' : 'Looks good'}
        </Button>
      </div>
    </VisitFrame>
  );
}
