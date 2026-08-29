import { spawn } from "node:child_process";
import ffmpegPath from "ffmpeg-static";

const SAMPLE_RATE = 16000;

/**
 * Re-encodes an arbitrary audio file (webm, mp3, wav, ...) into a mono WAV
 * container, for engines (like the Gemini API) that need a well-known
 * container format rather than whatever the browser's MediaRecorder
 * happened to produce.
 */
export function decodeToWav(input: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    if (!ffmpegPath) {
      reject(new Error("ffmpeg binary not found"));
      return;
    }

    const ffmpeg = spawn(ffmpegPath, [
      "-i", "pipe:0",
      "-f", "wav",
      "-ac", "1",
      "-ar", String(SAMPLE_RATE),
      "pipe:1",
    ]);

    const chunks: Buffer[] = [];
    let stderr = "";

    ffmpeg.stdout.on("data", (chunk: Buffer) => chunks.push(chunk));
    ffmpeg.stderr.on("data", (chunk: Buffer) => {
      stderr += chunk.toString();
    });

    ffmpeg.on("error", reject);
    ffmpeg.on("close", (code) => {
      if (code !== 0) {
        reject(new Error(`ffmpeg exited with code ${code}: ${stderr}`));
        return;
      }
      resolve(Buffer.concat(chunks));
    });

    ffmpeg.stdin.on("error", () => {
      // ffmpeg may close stdin early on invalid input; the exit handler reports the real error.
    });
    ffmpeg.stdin.end(input);
  });
}
