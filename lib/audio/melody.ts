import Pitchfinder from "pitchfinder";
import { PCM_SAMPLE_RATE } from "./decode";

const FRAME_SIZE = 4096; // ~256ms per frame at 16kHz, enough to resolve a hummed note
const MIN_MIDI_JUMP = 0.5; // ignore pitch jitter smaller than a quarter-tone

function freqToMidi(freq: number): number {
  return 69 + 12 * Math.log2(freq / 440);
}

/**
 * Extracts a key-invariant melodic contour from raw audio samples: a sequence
 * of semitone deltas between consecutive detected notes. Silence/unvoiced
 * frames are dropped, and repeated/near-identical notes are collapsed.
 */
export function extractMelody(samples: Float32Array): number[] {
  const detector = Pitchfinder.YIN({ sampleRate: PCM_SAMPLE_RATE });
  const frequencies = Pitchfinder.frequencies(detector, samples, {
    sampleRate: PCM_SAMPLE_RATE,
    quantization: PCM_SAMPLE_RATE / FRAME_SIZE,
  });

  const notes: number[] = [];
  for (const freq of frequencies) {
    if (!freq) continue;
    const midi = freqToMidi(freq);
    const last = notes[notes.length - 1];
    if (last === undefined || Math.abs(midi - last) >= MIN_MIDI_JUMP) {
      notes.push(midi);
    }
  }

  const melody: number[] = [];
  for (let i = 1; i < notes.length; i++) {
    melody.push(Math.round(notes[i] - notes[i - 1]));
  }
  return melody;
}
