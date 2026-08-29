"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { CloseIcon, PlayingBarsIcon } from "./icons";

declare global {
  interface Window {
    YT?: {
      Player: new (
        elementId: string,
        options: { events?: Record<string, (event: { data: number }) => void> },
      ) => { destroy: () => void };
      PlayerState: { PLAYING: number };
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

export type VideoResult = {
  id: string;
  videoId: string;
  title: string;
  channelTitle: string;
  thumbnailUrl: string;
};

const YT_PLAYER_ELEMENT_ID = "shared-youtube-player";
let playerElementCounter = 0;

type VideoResultsProps = {
  videos: VideoResult[];
};

export function VideoResults({ videos }: VideoResultsProps) {
  const [playingVideoId, setPlayingVideoId] = useState<string | null>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const playerElementId = useRef(`${YT_PLAYER_ELEMENT_ID}-${++playerElementCounter}`);

  const videoItemRefs = useRef(new Map<string, HTMLLIElement>());
  const flipPrevRects = useRef<Map<string, DOMRect> | null>(null);

  const orderedVideos = useMemo(() => {
    if (!playingVideoId) return videos;
    const index = videos.findIndex((v) => v.videoId === playingVideoId);
    if (index <= 0) return videos;
    const reordered = [...videos];
    const [playing] = reordered.splice(index, 1);
    reordered.unshift(playing);
    return reordered;
  }, [videos, playingVideoId]);

  function handlePlayVideo(videoId: string) {
    const rects = new Map<string, DOMRect>();
    videoItemRefs.current.forEach((el, id) => {
      rects.set(id, el.getBoundingClientRect());
    });
    flipPrevRects.current = rects;
    setPlayingVideoId(videoId);
  }

  // FLIP: slide list items smoothly into their new position when the
  // playing video jumps to the top of the list.
  useLayoutEffect(() => {
    const prevRects = flipPrevRects.current;
    if (!prevRects) return;
    flipPrevRects.current = null;

    videoItemRefs.current.forEach((el, id) => {
      const prev = prevRects.get(id);
      if (!prev) return;
      const next = el.getBoundingClientRect();
      const deltaY = prev.top - next.top;
      if (Math.abs(deltaY) < 1) return;
      el.style.transition = "none";
      el.style.transform = `translateY(${deltaY}px)`;
      // Force reflow so the browser registers the starting transform
      // before we animate it back to identity.
      void el.offsetHeight;
      requestAnimationFrame(() => {
        el.style.transition = "transform 420ms cubic-bezier(0.22, 1, 0.36, 1)";
        el.style.transform = "";
      });
    });
  }, [orderedVideos]);

  // Track the YouTube player's actual play/pause state so the equalizer
  // icon only animates while the video is really playing.
  useEffect(() => {
    if (!playingVideoId) {
      setIsVideoPlaying(false);
      return;
    }
    setIsVideoPlaying(false);

    let player: { destroy: () => void } | undefined;
    let cancelled = false;

    function createPlayer() {
      if (cancelled || !window.YT) return;
      player = new window.YT.Player(playerElementId.current, {
        events: {
          onStateChange: (event) => {
            setIsVideoPlaying(event.data === window.YT!.PlayerState.PLAYING);
          },
        },
      });
    }

    if (window.YT?.Player) {
      createPlayer();
    } else {
      if (!document.getElementById("youtube-iframe-api")) {
        const script = document.createElement("script");
        script.id = "youtube-iframe-api";
        script.src = "https://www.youtube.com/iframe_api";
        document.body.appendChild(script);
      }
      const previousReady = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        previousReady?.();
        createPlayer();
      };
    }

    return () => {
      cancelled = true;
      player?.destroy();
    };
  }, [playingVideoId]);

  if (videos.length === 0) return null;

  return (
    <ul>
      {orderedVideos.map((video) => (
        <li
          key={video.id}
          ref={(el) => {
            if (el) videoItemRefs.current.set(video.id, el);
            else videoItemRefs.current.delete(video.id);
          }}
          className="border-t border-white/10"
        >
          {playingVideoId === video.videoId ? (
            <div className="p-3">
              <div className="aspect-video w-full overflow-hidden rounded-xl bg-black">
                <iframe
                  id={playerElementId.current}
                  src={`https://www.youtube.com/embed/${video.videoId}?autoplay=1&enablejsapi=1`}
                  title={video.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  className="h-full w-full"
                />
              </div>
              <div className="mt-2 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-white">
                    {video.title}
                  </p>
                  <p className="truncate text-xs text-white/50">
                    {video.channelTitle}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <PlayingBarsIcon className="h-4 w-4 text-white" active={isVideoPlaying} />
                  <button
                    type="button"
                    aria-label="ปิดวิดีโอ"
                    onClick={() => setPlayingVideoId(null)}
                    className="rounded-full bg-white/10 p-1.5 text-white/60 transition-colors duration-150 hover:bg-white/20"
                  >
                    <CloseIcon className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => handlePlayVideo(video.videoId)}
              className="group flex w-full items-center gap-3 px-5 py-3 text-left transition-colors duration-150 hover:bg-white/5 active:bg-white/10"
            >
              <div className="relative h-12 w-20 shrink-0 overflow-hidden rounded-lg bg-slate-800 shadow-sm">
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
                <p className="truncate text-sm font-medium text-white">
                  {video.title}
                </p>
                <p className="truncate text-xs text-white/50">
                  {video.channelTitle}
                </p>
              </div>
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}
