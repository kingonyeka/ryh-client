'use client';

import { useEffect, useState } from 'react';

/** Speech at a normal distance reaches about this loudness (0 to 1), which fills the bars. */
const LOUD = 0.25;
const SILENCE = 128;

/** How many of `bars` the mic fills right now; 0 without a stream. */
export function useMicLevel(stream: MediaStream | null, bars: number) {
  const [level, setLevel] = useState(0);

  useEffect(() => {
    if (!stream || stream.getAudioTracks().length === 0 || !('AudioContext' in window)) return;

    const context = new AudioContext();
    const analyser = context.createAnalyser();
    context.createMediaStreamSource(stream).connect(analyser);
    const samples = new Uint8Array(analyser.fftSize);
    let frame = 0;

    function read() {
      analyser.getByteTimeDomainData(samples);
      const sum = samples.reduce((total, sample) => total + ((sample - SILENCE) / SILENCE) ** 2, 0);
      const loudness = Math.sqrt(sum / samples.length);
      // React skips the render when the number of bars hasn't changed.
      setLevel(Math.min(bars, Math.round((loudness / LOUD) * bars)));
      frame = requestAnimationFrame(read);
    }
    read();

    return () => {
      cancelAnimationFrame(frame);
      setLevel(0);
      void context.close();
    };
  }, [stream, bars]);

  return level;
}
