"use client";

import * as React from "react";
import Image from "next/image";
import { useReducedMotion } from "framer-motion";

export function HeroVideoGlobe() {
  const reducedMotion = useReducedMotion();
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const enforcingRateRef = React.useRef(false);
  const [useVideo, setUseVideo] = React.useState(false);

  const enforceSlowPlayback = React.useCallback(() => {
    const video = videoRef.current;
    if (!video || reducedMotion) return;
    enforcingRateRef.current = true;
    video.defaultPlaybackRate = 0.35;
    video.playbackRate = 0.35;
    enforcingRateRef.current = false;
  }, [reducedMotion]);

  const playVideo = React.useCallback(() => {
    const video = videoRef.current;
    if (!video || reducedMotion) return;
    enforceSlowPlayback();
    void video.play().catch(() => {
      // Browser autoplay policy can reject even muted playback in edge cases.
    });
  }, [enforceSlowPlayback, reducedMotion]);

  const handleLoadedMetadata = React.useCallback(() => {
    enforceSlowPlayback();
    playVideo();
  }, [enforceSlowPlayback, playVideo]);

  React.useEffect(() => {
    if (reducedMotion) {
      setUseVideo(false);
      return;
    }

    const desktop = window.matchMedia("(min-width: 1024px)");
    const device = navigator as Navigator & { deviceMemory?: number };
    const canDecodeSmoothly =
      desktop.matches &&
      (navigator.hardwareConcurrency ?? 4) >= 4 &&
      (device.deviceMemory ?? 4) >= 4;

    if (!canDecodeSmoothly) {
      setUseVideo(false);
      return;
    }

    let cancelled = false;
    let timeoutId: ReturnType<typeof globalThis.setTimeout> | undefined;
    let idleId: number | undefined;

    const enable = () => {
      if (!cancelled) setUseVideo(true);
    };

    if ("requestIdleCallback" in window) {
      idleId = window.requestIdleCallback(enable, { timeout: 1400 });
    } else {
      timeoutId = globalThis.setTimeout(enable, 900);
    }

    return () => {
      cancelled = true;
      if (timeoutId) globalThis.clearTimeout(timeoutId);
      if (idleId && "cancelIdleCallback" in window) {
        window.cancelIdleCallback(idleId);
      }
    };
  }, [reducedMotion]);

  React.useEffect(() => {
    const video = videoRef.current;
    if (!video || reducedMotion || !useVideo) return;

    const keepSlow = () => {
      if (!enforcingRateRef.current && video.playbackRate !== 0.35) {
        enforceSlowPlayback();
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          playVideo();
        } else {
          video.pause();
        }
      },
      { threshold: 0.2 },
    );

    enforceSlowPlayback();
    video.addEventListener("play", keepSlow);
    video.addEventListener("ratechange", keepSlow);
    observer.observe(video);

    return () => {
      observer.disconnect();
      video.removeEventListener("play", keepSlow);
      video.removeEventListener("ratechange", keepSlow);
      video.pause();
    };
  }, [enforceSlowPlayback, playVideo, reducedMotion, useVideo]);

  if (reducedMotion || !useVideo) {
    return (
      <div className="home-globe-stage pointer-events-none absolute inset-0">
        <Image
          src="/home/hero-globe.png"
          alt="银白色地球展示跨境贸易网络"
          fill
          priority
          sizes="(max-width: 640px) 760px, (max-width: 1024px) 1040px, 1320px"
          className="home-globe-video object-contain"
        />
      </div>
    );
  }

  return (
    <div className="home-globe-stage pointer-events-none absolute inset-0">
      <video
        ref={videoRef}
        className="home-globe-video h-full w-full object-contain"
        poster="/home/hero-globe.png"
        muted
        playsInline
        loop
        autoPlay
        preload="metadata"
        aria-label="银白色地球视频展示跨境贸易网络"
        onLoadedMetadata={handleLoadedMetadata}
      >
        <source src="/home/hero-globe.mp4" type="video/mp4" />
      </video>
    </div>
  );
}
