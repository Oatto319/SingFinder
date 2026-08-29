"use client";

import { useEffect, useRef, useState } from "react";
import { CloseIcon, LogoMark, MicIcon } from "./icons";

type ListeningScreenProps = {
  onCancel: () => void;
};

type SingResult = {
  source: "genius";
  id: string;
  title: string;
  artist: string;
  coverUrl: string | null;
  url: string;
};

type Transcript = { language: "thai" | "english"; text: string };

type Phase = "recording" | "processing" | "results" | "error";

export function ListeningScreen({ onCancel }: ListeningScreenProps) {
  const [phase, setPhase] = useState<Phase>("recording");
  const [attempt, setAttempt] = useState(0);
  const [errorMessage, setErrorMessage] = useState("");
  const [transcripts, setTranscripts] = useState<Transcript[]>([]);
  const [results, setResults] = useState<SingResult[]>([]);
  const [queryDraft, setQueryDraft] = useState("");
  const [isResearching, setIsResearching] = useState(false);

  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    let cancelled = false;

    async function submitRecording(blob: Blob) {
      setPhase("processing");
      try {
        const formData = new FormData();
        const extension = blob.type.includes("wav") ? "wav" : "webm";
        formData.append("audio", blob, `recording.${extension}`);

        const response = await fetch("/api/search/recognize", {
          method: "POST",
          body: formData,
        });
        const data = await response.json();

        if (cancelled) return;

        if (!response.ok) {
          if (response.status === 422) {
            setErrorMessage("ฟังไม่ชัดเจน ลองร้องหรือฮัมให้ชัดและยาวขึ้นอีกนิด");
          } else {
            setErrorMessage("ไม่สามารถประมวลผลเสียงได้ กรุณาลองใหม่");
          }
          setPhase("error");
          return;
        }

        const receivedTranscripts: Transcript[] = data.transcripts ?? [];
        setTranscripts(receivedTranscripts);
        setQueryDraft(receivedTranscripts[0]?.text ?? "");
        setResults(data.results ?? []);
        setPhase("results");
      } catch {
        if (!cancelled) {
          setErrorMessage("เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ กรุณาลองใหม่");
          setPhase("error");
        }
      }
    }

    async function start() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        streamRef.current = stream;
        chunksRef.current = [];

        const mimeType = MediaRecorder.isTypeSupported("audio/webm")
          ? "audio/webm"
          : undefined;
        const recorder = new MediaRecorder(
          stream,
          mimeType ? { mimeType } : undefined
        );
        recorderRef.current = recorder;

        recorder.ondataavailable = (event) => {
          if (event.data.size > 0) chunksRef.current.push(event.data);
        };
        recorder.onstop = () => {
          stream.getTracks().forEach((track) => track.stop());
          if (cancelled) return;
          const blob = new Blob(chunksRef.current, {
            type: recorder.mimeType || "audio/webm",
          });
          submitRecording(blob);
        };

        recorder.start();
      } catch {
        if (!cancelled) {
          setErrorMessage("ไม่สามารถเข้าถึงไมโครโฟนได้ กรุณาอนุญาตการใช้งานไมค์");
          setPhase("error");
        }
      }
    }

    start();

    return () => {
      cancelled = true;
      if (recorderRef.current?.state === "recording") {
        recorderRef.current.stop();
      }
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, [attempt]);

  async function handleTextSearch() {
    const q = queryDraft.trim();
    if (!q) return;

    setIsResearching(true);
    try {
      const response = await fetch(
        `/api/search/text?q=${encodeURIComponent(q)}`
      );
      const data = await response.json();
      if (response.ok) {
        setResults(data.results ?? []);
      }
    } catch {
      // keep showing the previous results if the re-search fails
    } finally {
      setIsResearching(false);
    }
  }

  function handleStop() {
    if (recorderRef.current?.state === "recording") {
      recorderRef.current.stop();
    }
  }

  function handleRetry() {
    setResults([]);
    setTranscripts([]);
    setQueryDraft("");
    setErrorMessage("");
    setPhase("recording");
    setAttempt((value) => value + 1);
  }

  return (
    <div className="fixed inset-0 z-[60] flex animate-fade-in flex-col overflow-hidden bg-gradient-to-b from-sky-300 via-blue-500 to-blue-600 px-6 py-8 sm:py-12">
      <div className="flex w-full items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5">
          <LogoMark className="h-9 w-9" />
          <span className="text-lg font-extrabold tracking-tight text-white sm:text-xl">
            SINGFINDER
          </span>
        </div>
        {phase !== "recording" && (
          <button
            type="button"
            aria-label="ปิด"
            onClick={onCancel}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20 text-white transition-all duration-150 hover:bg-white/30 active:scale-90"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        )}
      </div>

      {(phase === "recording" || phase === "processing") && (
        <div className="flex flex-1 animate-scale-in flex-col items-center justify-center gap-6">
          <button
            type="button"
            onClick={handleStop}
            disabled={phase !== "recording"}
            aria-label="หยุดและค้นหา"
            className="relative flex h-52 w-52 items-center justify-center sm:h-64 sm:w-64"
          >
            {phase === "recording" && (
              <>
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white/15" />
                <span className="absolute inline-flex h-[85%] w-[85%] animate-pulse rounded-full bg-white/20" />
              </>
            )}
            <span className="absolute inline-flex h-2/3 w-2/3 rounded-full bg-white/25" />
            <div className="relative flex h-28 w-28 items-center justify-center rounded-full bg-white/30 sm:h-32 sm:w-32">
              <MicIcon className="h-12 w-12 text-white" />
            </div>
          </button>

          <div className="text-center">
            <p className="text-2xl font-bold text-white sm:text-3xl">
              {phase === "recording" ? "กำลังฟัง" : "กำลังค้นหา..."}
            </p>
            <p className="mt-1 text-sm text-white/80 sm:text-base">
              {phase === "recording"
                ? "แตะไมค์เมื่อร้องหรือฮัมเสร็จแล้ว"
                : "กรุณาอย่ารีเฟรชหรือปิดหน้านี้"}
            </p>
          </div>
        </div>
      )}

      {phase === "error" && (
        <div className="flex flex-1 animate-scale-in flex-col items-center justify-center gap-4 text-center">
          <p className="text-xl font-bold text-white sm:text-2xl">
            เกิดข้อผิดพลาด
          </p>
          <p className="max-w-xs text-sm text-white/80 sm:text-base">
            {errorMessage}
          </p>
        </div>
      )}

      {phase === "results" && (
        <div className="flex flex-1 animate-scale-in flex-col gap-4 overflow-y-auto py-4">
          {transcripts.length > 0 && (
            <div className="flex flex-col items-center gap-1 text-center text-sm text-white/80">
              {transcripts.map((entry) => (
                <p key={entry.language}>
                  {entry.language === "thai" ? "ไทย" : "English"}: &ldquo;
                  {entry.text}&rdquo;
                </p>
              ))}
            </div>
          )}

          {transcripts.length > 0 && (
            <div className="mx-auto flex w-full max-w-md items-center gap-2">
              <input
                type="text"
                value={queryDraft}
                onChange={(event) => setQueryDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") handleTextSearch();
                }}
                placeholder="แก้คำที่ฟังผิดแล้วค้นหาใหม่..."
                className="w-full rounded-full border border-white/40 bg-white/15 px-4 py-2.5 text-sm text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-white/60"
              />
              <button
                type="button"
                onClick={handleTextSearch}
                disabled={isResearching || !queryDraft.trim()}
                className="shrink-0 rounded-full bg-white px-4 py-2.5 text-sm font-bold text-blue-600 transition-transform duration-150 hover:scale-105 active:scale-95 disabled:opacity-50"
              >
                {isResearching ? "..." : "ค้นหา"}
              </button>
            </div>
          )}

          {results.length > 0 ? (
            <ul className="mx-auto flex w-full max-w-md flex-col gap-3">
              {results.map((song) => (
                <li
                  key={song.id}
                  className="rounded-2xl bg-white/15 px-5 py-4 backdrop-blur-sm"
                >
                  <a href={song.url} target="_blank" rel="noreferrer">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-base font-semibold text-white">
                        {song.title}
                      </p>
                      <span className="shrink-0 rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white/80">
                        Genius
                      </span>
                    </div>
                    <p className="truncate text-sm text-white/70">
                      {song.artist}
                    </p>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-8 text-center text-base text-white/80">
              ไม่พบเพลงที่ตรงกับที่ได้ยิน ลองร้องท่อนอื่นดูนะ
            </p>
          )}
        </div>
      )}

      <div className="flex items-center justify-center gap-3 pt-4">
        {phase === "results" || phase === "error" ? (
          <button
            type="button"
            onClick={handleRetry}
            className="animate-slide-up rounded-full bg-white px-10 py-3 text-sm font-bold text-blue-600 shadow-lg transition-all duration-150 hover:scale-105 hover:opacity-90 active:scale-95 sm:text-base"
          >
            ลองอีกครั้ง
          </button>
        ) : (
          <button
            type="button"
            onClick={onCancel}
            className="animate-slide-up rounded-full bg-white px-10 py-3 text-sm font-bold text-blue-600 shadow-lg transition-all duration-150 hover:scale-105 hover:opacity-90 active:scale-95 sm:text-base"
          >
            ยกเลิก
          </button>
        )}
      </div>
    </div>
  );
}
