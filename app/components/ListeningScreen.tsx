"use client";

import { useEffect, useRef, useState } from "react";
import { CloseIcon, LogoMark, MicIcon } from "./icons";

type ListeningScreenProps = {
  onCancel: () => void;
};

type VideoResult = {
  id: string;
  videoId: string;
  title: string;
  channelTitle: string;
  thumbnailUrl: string;
};

type Phase = "recording" | "processing" | "confirm" | "error";

type SpeechRecognitionResultLike = {
  isFinal: boolean;
  0: { transcript: string };
};

type SpeechRecognitionEventLike = {
  results: ArrayLike<SpeechRecognitionResultLike>;
};

type SpeechRecognitionErrorEventLike = {
  error: string;
};

type SpeechRecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
};

function getSpeechRecognitionCtor(): (new () => SpeechRecognitionLike) | null {
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function ListeningScreen({ onCancel }: ListeningScreenProps) {
  const [phase, setPhase] = useState<Phase>("recording");
  const [attempt, setAttempt] = useState(0);
  const [errorMessage, setErrorMessage] = useState("");
  const [queryDraft, setQueryDraft] = useState("");
  const [results, setResults] = useState<VideoResult[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [playingVideoId, setPlayingVideoId] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const transcriptRef = useRef("");

  useEffect(() => {
    let cancelled = false;

    const SpeechRecognitionCtor = getSpeechRecognitionCtor();
    if (!SpeechRecognitionCtor) {
      setErrorMessage(
        "เบราว์เซอร์นี้ไม่รองรับการถอดเสียง กรุณาใช้ Chrome หรือ Edge",
      );
      setPhase("error");
      return;
    }

    const recognition = new SpeechRecognitionCtor();
    recognition.lang = "th-TH";
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognitionRef.current = recognition;
    transcriptRef.current = "";

    recognition.onresult = (event) => {
      let text = "";
      for (let i = 0; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) text += result[0].transcript;
      }
      transcriptRef.current = text.trim();
    };

    recognition.onerror = (event) => {
      if (cancelled) return;
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        setErrorMessage("ไม่สามารถเข้าถึงไมโครโฟนได้ กรุณาอนุญาตการใช้งานไมค์");
        setPhase("error");
      } else if (event.error !== "no-speech" && event.error !== "aborted") {
        setErrorMessage("ไม่สามารถถอดเสียงได้ กรุณาลองใหม่");
        setPhase("error");
      }
    };

    recognition.onend = () => {
      if (cancelled) return;
      const transcript = transcriptRef.current.trim();
      if (!transcript) {
        setErrorMessage("ฟังไม่ชัดเจน ลองร้องหรือฮัมให้ชัดและยาวขึ้นอีกนิด");
        setPhase("error");
        return;
      }
      setQueryDraft(transcript);
      setResults([]);
      setHasSearched(false);
      setPhase("confirm");
    };

    try {
      recognition.start();
    } catch {
      if (!cancelled) {
        setErrorMessage("ไม่สามารถเข้าถึงไมโครโฟนได้ กรุณาอนุญาตการใช้งานไมค์");
        setPhase("error");
      }
    }

    return () => {
      cancelled = true;
      recognitionRef.current?.abort();
    };
  }, [attempt]);

  async function handleSearch() {
    const q = queryDraft.trim();
    if (!q) return;

    setIsSearching(true);
    setPlayingVideoId(null);
    try {
      const response = await fetch(`/api/search/youtube?q=${encodeURIComponent(q)}`);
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
    if (recognitionRef.current) {
      setPhase("processing");
      recognitionRef.current.stop();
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
                {results.map((video) => (
                  <li
                    key={video.id}
                    className="overflow-hidden rounded-2xl bg-white/15 backdrop-blur-sm"
                  >
                    {playingVideoId === video.videoId ? (
                      <div className="p-3">
                        <div className="aspect-video w-full overflow-hidden rounded-xl bg-black">
                          <iframe
                            src={`https://www.youtube.com/embed/${video.videoId}?autoplay=1`}
                            title={video.title}
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                            allowFullScreen
                            className="h-full w-full"
                          />
                        </div>
                        <div className="mt-2 flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-white">
                              {video.title}
                            </p>
                            <p className="truncate text-xs text-white/70">
                              {video.channelTitle}
                            </p>
                          </div>
                          <button
                            type="button"
                            aria-label="ปิดวิดีโอ"
                            onClick={() => setPlayingVideoId(null)}
                            className="shrink-0 rounded-full bg-white/20 p-1.5 text-white transition-colors duration-150 hover:bg-white/30"
                          >
                            <CloseIcon className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setPlayingVideoId(video.videoId)}
                        className="group flex w-full items-center gap-3 px-4 py-3 text-left transition-colors duration-150 hover:bg-white/10"
                      >
                        <div className="relative h-12 w-20 shrink-0 overflow-hidden rounded-lg bg-white/20">
                          {video.thumbnailUrl && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={video.thumbnailUrl}
                              alt=""
                              className="h-full w-full object-cover transition-transform duration-150 group-hover:scale-105"
                            />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-white">
                            {video.title}
                          </p>
                          <p className="truncate text-xs text-white/70">
                            {video.channelTitle}
                          </p>
                        </div>
                      </button>
                    )}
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
