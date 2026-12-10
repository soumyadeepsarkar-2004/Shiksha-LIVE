/**
 * @module src/components/player/YouTubeEmbedPlayer.tsx
 * @description Hardened privacy-enhanced (youtube-nocookie.com) YouTube Video & Playlist player
 * with custom SikshaLive controls, right-click/embed-link deterrence, playback speed sync,
 * playlist next/prev navigation, and real watch-time progress reporting.
 */
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  SkipBack,
  SkipForward,
  ListVideo,
  ShieldCheck,
} from "lucide-react";
import { buildHardenedYouTubeEmbedUrl, type YouTubeSource } from "@/lib/youtube";

interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  setPlaybackRate: (rate: number) => void;
  mute: () => void;
  unMute: () => void;
  isMuted: () => boolean;
  nextVideo: () => void;
  previousVideo: () => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  getPlayerState: () => number;
  destroy: () => void;
}

declare global {
  interface Window {
    YT?: {
      Player: new (
        element: HTMLElement | string,
        options: {
          host?: string;
          videoId?: string;
          width?: string | number;
          height?: string | number;
          playerVars?: Record<string, string | number>;
          events?: {
            onReady?: () => void;
            onStateChange?: (event: { data: number }) => void;
            onError?: () => void;
          };
        }
      ) => YTPlayerInstance;
      PlayerState?: {
        ENDED: number;
        PLAYING: number;
        PAUSED: number;
        BUFFERING: number;
      };
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

let ytApiPromise: Promise<NonNullable<Window["YT"]>> | null = null;

function loadYouTubeIframeApi(): Promise<NonNullable<Window["YT"]>> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Browser required"));
  }
  if (window.YT?.Player) {
    return Promise.resolve(window.YT);
  }
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise<NonNullable<Window["YT"]>>((resolve, reject) => {
    const timeout = window.setTimeout(() => {
      ytApiPromise = null;
      reject(new Error("YouTube IFrame API load timeout"));
    }, 5000);

    const prevCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      window.clearTimeout(timeout);
      if (prevCallback) prevCallback();
      if (window.YT?.Player) {
        resolve(window.YT);
      } else {
        ytApiPromise = null;
        reject(new Error("YouTube API unavailable"));
      }
    };

    const existingScript = document.querySelector('script[src*="youtube.com/iframe_api"]');
    if (!existingScript) {
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      tag.async = true;
      tag.onerror = () => {
        window.clearTimeout(timeout);
        ytApiPromise = null;
        reject(new Error("Failed to load YouTube API script"));
      };
      document.head.appendChild(tag);
    }
  });

  return ytApiPromise;
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return "0:00";
  const total = Math.floor(sec);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }
  return `${m}:${String(s).padStart(2, "0")}`;
}

interface YouTubeEmbedPlayerProps {
  source: YouTubeSource;
  playbackRate?: number;
  fallbackDurationSec?: number | null;
  onProgress?: (pct: number, forceComplete?: boolean) => void;
}

export default function YouTubeEmbedPlayer({
  source,
  playbackRate = 1,
  fallbackDurationSec,
  onProgress,
}: YouTubeEmbedPlayerProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const onProgressRef = useRef(onProgress);
  onProgressRef.current = onProgress;

  const [apiFailed, setApiFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [currentSec, setCurrentSec] = useState(0);
  const [durationSec, setDurationSec] = useState(fallbackDurationSec || 0);

  const sourceKey = `${source.videoId || ""}|${source.playlistId || ""}|${source.index ?? ""}|${source.startSec ?? ""}`;

  useEffect(() => {
    let cancelled = false;
    let pollId: number | null = null;
    setApiFailed(false);
    setReady(false);
    setPlaying(false);
    setCurrentSec(0);
    setDurationSec(fallbackDurationSec || 0);

    loadYouTubeIframeApi()
      .then((YT) => {
        if (cancelled || !mountRef.current) return;
        mountRef.current.innerHTML = "";
        const targetEl = document.createElement("div");
        targetEl.className = "w-full h-full";
        mountRef.current.appendChild(targetEl);

        const playerVars: Record<string, string | number> = {
          controls: 0,
          rel: 0,
          modestbranding: 1,
          iv_load_policy: 3,
          playsinline: 1,
          disablekb: 1,
          fs: 0,
          origin: window.location.origin,
        };
        if (source.playlistId) {
          playerVars.listType = "playlist";
          playerVars.list = source.playlistId;
        }
        if (source.index !== undefined) {
          playerVars.index = source.index;
        }
        if (source.startSec !== undefined) {
          playerVars.start = source.startSec;
        }

        const instance = new YT.Player(targetEl, {
          host: "https://www.youtube-nocookie.com",
          ...(source.videoId ? { videoId: source.videoId } : {}),
          width: "100%",
          height: "100%",
          playerVars,
          events: {
            onReady: () => {
              if (cancelled) return;
              setReady(true);
              try {
                instance.setPlaybackRate(playbackRate);
                const dur = instance.getDuration();
                if (dur > 0) setDurationSec(dur);
              } catch {
                // Ignore transient player reads
              }
            },
            onStateChange: (ev) => {
              if (cancelled) return;
              const isNowPlaying = ev.data === 1;
              setPlaying(isNowPlaying);
              try {
                const dur = instance.getDuration() || fallbackDurationSec || 0;
                if (dur > 0) setDurationSec(dur);
                if (ev.data === 0) {
                  setCurrentSec(dur);
                  onProgressRef.current?.(100, true);
                }
              } catch {
                // Ignore
              }
            },
            onError: () => {
              if (!cancelled) setApiFailed(true);
            },
          },
        });

        playerRef.current = instance;

        pollId = window.setInterval(() => {
          try {
            if (!playerRef.current) return;
            const state = playerRef.current.getPlayerState();
            const cur = playerRef.current.getCurrentTime() || 0;
            const dur = playerRef.current.getDuration() || fallbackDurationSec || 0;
            if (dur > 0) setDurationSec(dur);
            setCurrentSec(cur);
            if (state === 1 && dur > 0 && cur > 0) {
              const pct = Math.min(100, Math.round((cur / dur) * 100));
              onProgressRef.current?.(pct, false);
            }
          } catch {
            // Player might still be mounting
          }
        }, 2000);
      })
      .catch(() => {
        if (!cancelled) setApiFailed(true);
      });

    return () => {
      cancelled = true;
      if (pollId) window.clearInterval(pollId);
      try {
        playerRef.current?.destroy();
      } catch {
        // Ignore teardown issues
      }
      playerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sourceKey]);

  // Sync speed buttons cleanly into active YT.Player
  useEffect(() => {
    if (!ready || !playerRef.current) return;
    try {
      playerRef.current.setPlaybackRate(playbackRate);
    } catch {
      // Ignore unsupported rate transitions
    }
  }, [ready, playbackRate]);

  useEffect(() => {
    const onFsChange = () => {
      setFullscreen(document.fullscreenElement === wrapperRef.current);
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  const togglePlay = () => {
    if (!playerRef.current || !ready) return;
    try {
      if (playing) {
        playerRef.current.pauseVideo();
      } else {
        playerRef.current.playVideo();
      }
    } catch {
      // Ignore
    }
  };

  const toggleMute = () => {
    if (!playerRef.current || !ready) return;
    try {
      if (muted) {
        playerRef.current.unMute();
        setMuted(false);
      } else {
        playerRef.current.mute();
        setMuted(true);
      }
    } catch {
      // Ignore
    }
  };

  const toggleFullscreen = async () => {
    if (!wrapperRef.current) return;
    try {
      if (document.fullscreenElement === wrapperRef.current) {
        await document.exitFullscreen();
      } else {
        await wrapperRef.current.requestFullscreen();
      }
    } catch {
      // Ignore fullscreen denial
    }
  };

  const fallbackEmbedUrl = useMemo(
    () =>
      buildHardenedYouTubeEmbedUrl(source, {
        origin: typeof window !== "undefined" ? window.location.origin : undefined,
        controls: 1,
        enableJsApi: false,
      }),
    [source]
  );

  if (apiFailed) {
    return (
      <div
        onContextMenu={(e) => e.preventDefault()}
        className="w-full h-full relative bg-black select-none"
      >
        <iframe
          src={fallbackEmbedUrl}
          className="w-full h-full border-0"
          allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  }

  return (
    <div
      ref={wrapperRef}
      onContextMenu={(e) => e.preventDefault()}
      className="w-full h-full relative bg-black select-none flex flex-col justify-between overflow-hidden group"
    >
      {/* Privacy-Enhanced YouTube Mount */}
      <div ref={mountRef} className="w-full h-full pointer-events-none" />

      {/* Anti-Copy / Click-to-Toggle Interaction Shield (blocks Share/Copy/Watch-on-YouTube corner chrome) */}
      <button
        type="button"
        onClick={togglePlay}
        aria-label={playing ? "Pause lecture video" : "Play lecture video"}
        className="absolute inset-0 bottom-12 z-10 w-full cursor-pointer bg-transparent focus:outline-none flex items-center justify-center"
      >
        {!playing && (
          <span className="w-16 h-16 rounded-full bg-[#084036]/90 border-2 border-[#8EF3B8] text-[#8EF3B8] flex items-center justify-center shadow-2xl transition-transform group-hover:scale-105">
            <Play className="w-7 h-7 fill-current ml-0.5" />
          </span>
        )}
      </button>

      {/* Top Subtle Protected Mode & Playlist Pill */}
      <div className="pointer-events-none absolute top-3 left-3 right-3 z-20 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/65 backdrop-blur-sm border border-white/15 text-[10px] font-semibold text-[#8EF3B8]">
          <ShieldCheck className="w-3 h-3" />
          <span>SikshaLive Protected Embed</span>
        </span>
        {source.playlistId && (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/65 backdrop-blur-sm border border-white/15 text-[10px] font-semibold text-white">
            <ListVideo className="w-3 h-3 text-[#8EF3B8]" />
            <span>Playlist Mode</span>
          </span>
        )}
      </div>

      {/* Custom SikshaLive Bottom Control Bar */}
      <div className="absolute bottom-0 inset-x-0 z-20 bg-gradient-to-t from-black/95 via-black/80 to-transparent px-3 sm:px-4 pt-5 pb-2.5 flex items-center gap-2.5 text-white">
        <button
          type="button"
          onClick={togglePlay}
          disabled={!ready}
          aria-label={playing ? "Pause" : "Play"}
          className="p-1.5 rounded-lg hover:bg-white/15 transition disabled:opacity-40"
        >
          {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
        </button>

        {source.playlistId && (
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => playerRef.current?.previousVideo()}
              disabled={!ready}
              title="Previous video in playlist"
              className="p-1.5 rounded-lg hover:bg-white/15 transition disabled:opacity-40"
            >
              <SkipBack className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => playerRef.current?.nextVideo()}
              disabled={!ready}
              title="Next video in playlist"
              className="p-1.5 rounded-lg hover:bg-white/15 transition disabled:opacity-40"
            >
              <SkipForward className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <input
          type="range"
          min={0}
          max={durationSec > 0 ? durationSec : 100}
          value={Math.min(currentSec, durationSec || 100)}
          disabled={!ready || durationSec <= 0}
          onChange={(e) => {
            const target = Number(e.target.value);
            setCurrentSec(target);
            playerRef.current?.seekTo(target, true);
          }}
          aria-label="Seek video timeline"
          className="flex-1 h-1.5 accent-[#8EF3B8] cursor-pointer"
        />

        <span className="text-[11px] font-mono text-white/85 shrink-0">
          {formatTime(currentSec)} / {formatTime(durationSec)}
        </span>

        <span className="hidden sm:inline-block px-2 py-0.5 rounded bg-white/10 text-[10px] font-mono font-semibold text-[#8EF3B8]">
          {playbackRate}x
        </span>

        <button
          type="button"
          onClick={toggleMute}
          disabled={!ready}
          aria-label={muted ? "Unmute" : "Mute"}
          className="p-1.5 rounded-lg hover:bg-white/15 transition disabled:opacity-40"
        >
          {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>

        <button
          type="button"
          onClick={toggleFullscreen}
          aria-label={fullscreen ? "Exit fullscreen" : "Fullscreen"}
          className="p-1.5 rounded-lg hover:bg-white/15 transition"
        >
          {fullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
}
