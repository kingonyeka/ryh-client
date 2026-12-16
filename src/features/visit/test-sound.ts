const NOTES_HZ = [523, 659, 784];
const NOTE_SECONDS = 0.18;
const VOLUME = 0.2;

/** Sends an <audio> or <video> to the chosen speaker, in browsers that allow it. */
export function setSpeaker(element: HTMLMediaElement, speakerId: string | undefined) {
  if (speakerId && 'setSinkId' in element) void element.setSinkId(speakerId).catch(() => undefined);
}

/** Three short notes through the chosen speaker. */
export async function playTestSound(speakerId?: string) {
  const context = new AudioContext();
  const output = context.createMediaStreamDestination();
  const volume = context.createGain();
  volume.gain.value = VOLUME;
  volume.connect(output);

  NOTES_HZ.forEach((frequency, index) => {
    const note = context.createOscillator();
    note.frequency.value = frequency;
    note.connect(volume);
    note.start(context.currentTime + index * NOTE_SECONDS);
    note.stop(context.currentTime + (index + 1) * NOTE_SECONDS);
    if (index === NOTES_HZ.length - 1) note.onended = () => void context.close();
  });

  const audio = new Audio();
  setSpeaker(audio, speakerId);
  audio.srcObject = output.stream;
  await audio.play();
}
