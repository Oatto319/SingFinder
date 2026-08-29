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
  youtubeSearchUrl: string;
};

type Phase = "recording" | "processing" | "confirm" | "error";

function getClientId(): string {
  const KEY = "singfinder-client-id";
  let id = localStorage.getItem(KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(KEY, id);
  }
  return id;
}

export function ListeningScreen({ onCancel }: ListeningScreenProps) {
  const [phase, setPhase] = useState<Phase>("recording");
  const [attempt, setAttempt] = useState(0);
  const [errorMessage, setErrorMessage] = useState("");
  const [queryDraft, setQueryDraft] = useState("");
  const [results, setResults] = useState<SingResult[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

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

        const response = await fetch("/api/transcribe", {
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

        setQueryDraft(data.transcript ?? "");
        setResults([]);
        setHasSearched(false);
        setPhase("confirm");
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

  async function handleSearch() {
    const q = queryDraft.trim();
    if (!q) return;

    setIsSearching(true);
    try {
      const clientId = getClientId();
      const response = await fetch(
        `/api/search/text?q=${encodeURIComponent(q)}&clientId=${encodeURIComponent(clientId)}`
      );
      const data = await response.json();
      if (response.ok) {
        setResults(data.results ?? []);
      }
    } catch {
      // keep showing the previous results if the search fails
    } finally {
      setHasSearched(true);
      setIsSearching(false);
    }
  }

  function handleStop() {
    if (recorderRef.current?.state === "recording") {
      recorderRef.current.stop();
    }
  }

  function handleRetry() {
    setResults([]);
    setQueryDraft("");
    setHasSearched(false);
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
            aria-label="หยุดและถอดเสียง"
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
              {phase === "recording" ? "กำลังฟัง" : "กำลังถอดเสียง..."}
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

      {phase === "confirm" && (
        <div className="flex flex-1 animate-scale-in flex-col gap-4 overflow-y-auto py-4">
          <p className="text-center text-sm text-white/80">
            ได้ยินว่า &mdash; ตรวจสอบหรือแก้ไขก่อนค้นหา
          </p>

          <div className="mx-auto flex w-full max-w-md items-center gap-2">
            <input
              type="text"
              autoFocus
              value={queryDraft}
              onChange={(event) => setQueryDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") handleSearch();
              }}
              placeholder="แก้คำที่ฟังผิดได้ที่นี่..."
              className="w-full rounded-full border border-white/40 bg-white/15 px-4 py-2.5 text-sm text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-white/60"
            />
            <button
              type="button"
              onClick={handleSearch}
              disabled={isSearching || !queryDraft.trim()}
              className="shrink-0 rounded-full bg-white px-4 py-2.5 text-sm font-bold text-blue-600 transition-transform duration-150 hover:scale-105 active:scale-95 disabled:opacity-50"
            >
              {isSearching ? "..." : "ค้นหา"}
            </button>
          </div>

          {hasSearched &&
            (results.length > 0 ? (
              <ul className="mx-auto flex w-full max-w-md flex-col gap-3">
                {results.map((song) => (
                  <li
                    key={song.id}
                    className="rounded-2xl bg-white/15 px-5 py-4 backdrop-blur-sm"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-base font-semibold text-white">
                        {song.title}
                      </p>
                    </div>
                    <p className="truncate text-sm text-white/70">
                      {song.artist}
                    </p>
                    <div className="mt-3 flex gap-2">
                      <a
                        href={song.url}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-full bg-white/20 px-3 py-1.5 text-xs font-semibold text-white transition-colors duration-150 hover:bg-white/30"
                      >
                        Genius
                      </a>
                      <a
                        href={song.youtubeSearchUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-full bg-red-500/80 px-3 py-1.5 text-xs font-semibold text-white transition-colors duration-150 hover:bg-red-500"
                      >
                        YouTube
                      </a>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-8 text-center text-base text-white/80">
                ไม่พบเพลงที่ตรงกับที่ได้ยิน ลองแก้คำแล้วค้นหาใหม่ดูนะ
              </p>
            ))}
        </div>
      )}

      <div className="flex items-center justify-center gap-3 pt-4">
        {phase === "confirm" || phase === "error" ? (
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
