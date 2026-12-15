'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

export type DeviceProblem =
  /** The browser or the person said no. */
  | 'blocked'
  /** No camera or microphone. */
  | 'missing'
  /** Another app is using it. */
  | 'busy';

const PROBLEMS: Record<string, DeviceProblem> = {
  NotAllowedError: 'blocked',
  SecurityError: 'blocked',
  NotFoundError: 'missing',
  OverconstrainedError: 'missing',
  NotReadableError: 'busy',
  AbortError: 'busy',
};

type Choice = { cameraId?: string; micId?: string };
type DeviceLists = Record<'cameras' | 'mics' | 'speakers', MediaDeviceInfo[]>;

const NO_DEVICES: DeviceLists = { cameras: [], mics: [], speakers: [] };

const pick = (deviceId: string | undefined) =>
  deviceId ? { deviceId: { exact: deviceId } } : true;

async function listDevices(): Promise<DeviceLists> {
  const all = await navigator.mediaDevices.enumerateDevices();
  const ofKind = (kind: MediaDeviceKind) =>
    all.filter((device) => device.kind === kind && device.deviceId);
  return {
    cameras: ofKind('videoinput'),
    mics: ofKind('audioinput'),
    speakers: ofKind('audiooutput'),
  };
}

/** Camera and mic together; the mic alone when the camera is missing or busy. */
async function openStream({ cameraId, micId }: Choice) {
  const media = navigator.mediaDevices;
  // Missing on an insecure (http) address and in very old browsers.
  if (!media?.getUserMedia) throw new DOMException('No media devices', 'NotFoundError');
  try {
    return await media.getUserMedia({ video: pick(cameraId), audio: pick(micId) });
  } catch (error) {
    const problem = error instanceof DOMException ? PROBLEMS[error.name] : undefined;
    if (problem === 'blocked') throw error;
    return media.getUserMedia({ audio: pick(micId) });
  }
}

const stop = (stream: MediaStream | null) => stream?.getTracks().forEach((track) => track.stop());
const usedId = (tracks: MediaStreamTrack[]) => tracks[0]?.getSettings().deviceId;

/**
 * The camera and mic before the call (P2·23–25): asks for them, lists the choices, and turns
 * them on and off. Everything stops when the page is left.
 */
export function useDevices() {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [problem, setProblem] = useState<DeviceProblem>();
  const [isAsking, setIsAsking] = useState(false);
  const [devices, setDevices] = useState(NO_DEVICES);
  const [speakerId, setSpeakerId] = useState<string>();
  const [isCameraOn, setIsCameraOn] = useState(true);
  const [isMicOn, setIsMicOn] = useState(true);
  const openRef = useRef<MediaStream | null>(null);
  // Only the latest request counts: choosing twice quickly mustn't leave a camera running.
  const requestRef = useRef(0);

  const close = useCallback(() => {
    requestRef.current += 1;
    stop(openRef.current);
    openRef.current = null;
    setStream(null);
  }, []);

  useEffect(
    () => () => {
      requestRef.current += 1;
      stop(openRef.current);
    },
    [],
  );

  async function open(choice: Choice = {}) {
    const request = (requestRef.current += 1);
    setIsAsking(true);
    setProblem(undefined);
    // Some phones can't open a second camera while the first is running.
    stop(openRef.current);
    openRef.current = null;
    try {
      const next = await openStream(choice);
      if (request !== requestRef.current) return stop(next);
      next.getVideoTracks().forEach((track) => (track.enabled = isCameraOn));
      next.getAudioTracks().forEach((track) => (track.enabled = isMicOn));
      openRef.current = next;
      setStream(next);
      // Device names are only given once access is allowed.
      setDevices(await listDevices());
    } catch (error) {
      if (request !== requestRef.current) return;
      setStream(null);
      setProblem((error instanceof DOMException && PROBLEMS[error.name]) || 'busy');
    } finally {
      if (request === requestRef.current) setIsAsking(false);
    }
  }

  const cameraTracks = stream?.getVideoTracks() ?? [];
  const micTracks = stream?.getAudioTracks() ?? [];
  const cameraId = usedId(cameraTracks);
  const micId = usedId(micTracks);

  return {
    stream,
    problem,
    isAsking,
    ...devices,
    cameraId,
    micId,
    speakerId,
    hasCamera: cameraTracks.length > 0,
    hasMic: micTracks.length > 0,
    isCameraOn: isCameraOn && cameraTracks.length > 0,
    isMicOn: isMicOn && micTracks.length > 0,
    open,
    close,
    chooseCamera: (id: string) => void open({ cameraId: id, micId }),
    chooseMic: (id: string) => void open({ cameraId, micId: id }),
    chooseSpeaker: setSpeakerId,
    toggleCamera() {
      cameraTracks.forEach((track) => (track.enabled = !isCameraOn));
      setIsCameraOn(!isCameraOn);
    },
    toggleMic() {
      micTracks.forEach((track) => (track.enabled = !isMicOn));
      setIsMicOn(!isMicOn);
    },
  };
}

export type Devices = ReturnType<typeof useDevices>;
