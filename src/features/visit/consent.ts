import type { CallState } from './call';

/** What the person agreed to before the call (P2·27). */
export type Consent = {
  /** Sent to the API when they check in. */
  transcript: boolean;
  /**
   * TODO(api): there's nowhere to send this. Until there is, the app keeps the camera and mic off
   * while a recording is on, for anyone who didn't agree (user, 2026-12-15).
   */
  recording: boolean;
};

/**
 * Whether the call is being recorded: what Daily said last, or else Dr. Dieter's switch, which
 * means it will be.
 */
export function isRecordingOn(call: Pick<CallState, 'recording'>, isSwitchOn: boolean) {
  return call.recording === 'unknown' ? isSwitchOn : call.recording === 'on';
}

/** Sent as a question, the one thing Dr. Dieter sees live during the call. */
export const STOP_RECORDING_MESSAGE =
  "Please turn recording off. I don't agree to being recorded, so my camera and mic are off.";
