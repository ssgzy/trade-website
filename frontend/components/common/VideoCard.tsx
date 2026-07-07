"use client";

import * as React from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { Play, Pause, BadgeCheck, Radio } from "lucide-react";
import type { Video, Supplier, Locale } from "@/lib/types";
import { findCountry, localizedName } from "@/lib/countries";
import { coverGradient } from "@/lib/gradients";
import { cn } from "@/lib/utils";

type Variant = "preview" | "feed";

interface VideoCardProps {
  video: Video;
  supplier?: Supplier;
  variant?: Variant;
  href?: string;
  className?: string;
  /** feed 专用：是否当前聚焦条（有 src 才会自动播放） */
  active?: boolean;
  /** feed 专用：reduced-motion 下不自动播放 */
  reduced?: boolean;
  /** feed 专用：圆角（桌面 true / 移动满屏 false） */
  rounded?: boolean;
  /** feed 专用：悬浮操作列插槽（移动端右下） */
  overlayActions?: React.ReactNode;
}

/**
 * 通用视频卡。
 * - variant="preview"：首页/横滑墙的 9:16 竖屏卡（整卡是 Link）。
 * - variant="feed"：/discover 全屏沉浸版（视频面 + 底部信息遮罩 + 供应商内链 + 播放/暂停）。
 * 演示无真实 mp4：仅当 video.src 存在才挂 <video>，否则渐变封面 + ▶，不请求图片/视频。
 */
export function VideoCard(props: VideoCardProps) {
  if (props.variant === "feed") return <FeedCard {...props} />;
  return <PreviewCard {...props} />;
}

// ---------- preview（里程碑 2，保持不变） ----------
function PreviewCard({
  video,
  supplier,
  href = "/discover",
  className,
}: VideoCardProps) {
  const locale = useLocale() as Locale;
  const country = findCountry(video.country);

  return (
    <Link
      href={href}
      className={cn(
        "group relative block aspect-[9/16] w-[170px] shrink-0 overflow-hidden rounded-lg border border-border sm:w-[200px]",
        "transition-all duration-200 hover:-translate-y-1 hover:shadow-glow",
        className,
      )}
    >
      <div
        className="absolute inset-0"
        style={{ background: coverGradient(video.id) }}
        aria-hidden
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-black/20" />

      {video.live && (
        <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-pill bg-cta px-2 py-0.5 text-[10px] font-semibold text-white">
          <Radio className="size-3" /> LIVE
        </span>
      )}

      <span className="absolute inset-0 flex items-center justify-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-white/15 backdrop-blur-sm transition-transform group-hover:scale-110">
          <Play className="size-5 translate-x-0.5 fill-white text-white" />
        </span>
      </span>

      <div className="absolute inset-x-0 bottom-0 space-y-1.5 p-3">
        <div className="flex items-center gap-1.5 text-[11px] text-white/90">
          <span className="truncate font-medium">
            {supplier?.name ?? video.country}
          </span>
          {supplier?.verified && (
            <BadgeCheck className="size-3.5 shrink-0 text-accent" />
          )}
        </div>
        {country && (
          <span className="inline-flex items-center gap-1 rounded-pill bg-black/40 px-2 py-0.5 text-[10px] text-white/90">
            <span>{country.flag}</span>
            <span>{localizedName(country, locale)}</span>
          </span>
        )}
        <p className="line-clamp-2 text-xs font-medium leading-snug text-white">
          {video.title}
        </p>
      </div>
    </Link>
  );
}

// ---------- feed（本里程碑新增，全屏沉浸） ----------
function FeedCard({
  video,
  supplier,
  active = false,
  reduced = false,
  rounded = true,
  className,
  overlayActions,
}: VideoCardProps) {
  const locale = useLocale() as Locale;
  const t = useTranslations("discover");
  const country = findCountry(video.country);
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const hasSrc = Boolean(video.src);
  const [playing, setPlaying] = React.useState(false);

  const shouldPlay = active && hasSrc && !reduced;

  React.useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    if (shouldPlay) {
      el.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    } else {
      el.pause();
      if (!active) el.currentTime = 0;
      setPlaying(false);
    }
  }, [shouldPlay, active]);

  const togglePlay = () => {
    const el = videoRef.current;
    if (!el) {
      setPlaying((p) => !p); // 无真实视频：仅切换占位 ▶ 状态
      return;
    }
    if (el.paused) {
      el.play().then(() => setPlaying(true)).catch(() => {});
    } else {
      el.pause();
      setPlaying(false);
    }
  };

  return (
    <div
      className={cn(
        "relative h-full w-full overflow-hidden bg-black",
        rounded && "rounded-xl border border-border",
        className,
      )}
    >
      {/* 渐变封面兜底（不请求图片） */}
      <div
        className="absolute inset-0"
        style={{ background: coverGradient(video.id) }}
        aria-hidden
      />
      {/* 仅当有真实 src 才挂 video */}
      {hasSrc && (
        <video
          ref={videoRef}
          src={video.src}
          className="absolute inset-0 h-full w-full object-cover"
          muted
          loop
          playsInline
          preload="none"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-black/35" />

      {/* 直播徽标 + 在线人数 */}
      {video.live && (
        <div className="absolute left-3 top-3 flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-pill bg-red-600 px-2 py-0.5 text-[11px] font-semibold text-white">
            <span className="size-1.5 animate-pulse rounded-full bg-white" />
            {t("live.badge")}
          </span>
          {typeof video.liveViewers === "number" && (
            <span className="rounded-pill bg-black/45 px-2 py-0.5 text-[11px] text-white/90">
              {t("live.viewers", { n: video.liveViewers.toLocaleString() })}
            </span>
          )}
        </div>
      )}

      {/* 播放/暂停（点视频本体） */}
      <button
        type="button"
        onClick={togglePlay}
        aria-label={playing ? "暂停" : "播放"}
        className="absolute inset-0 flex items-center justify-center focus:outline-none"
      >
        {!playing && (
          <span className="flex size-16 items-center justify-center rounded-full bg-white/15 backdrop-blur-sm transition-transform hover:scale-110">
            {hasSrc ? (
              <Pause className="size-7 text-white" />
            ) : (
              <Play className="size-7 translate-x-0.5 fill-white text-white" />
            )}
          </span>
        )}
      </button>

      {/* 底部信息遮罩 */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 space-y-2 p-4 pr-16 sm:pr-20">
        <div className="pointer-events-auto flex items-center gap-2 text-sm text-white">
          <Link
            href={`/supplier/${video.supplierId}`}
            className="truncate font-semibold hover:underline"
          >
            {supplier?.name ?? video.country}
          </Link>
          {supplier?.verified && (
            <BadgeCheck className="size-4 shrink-0 text-accent" />
          )}
          {country && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-pill bg-black/40 px-2 py-0.5 text-[11px] text-white/90">
              <span>{country.flag}</span>
              <span>{localizedName(country, locale)}</span>
            </span>
          )}
        </div>
        <p className="line-clamp-2 max-w-md text-sm font-medium leading-snug text-white">
          {video.title}
        </p>
        <span className="inline-flex items-center rounded-pill border border-white/30 px-2 py-0.5 text-[11px] text-white/85">
          {video.industry}
        </span>
      </div>

      {/* 移动端悬浮操作列 */}
      {overlayActions && (
        <div className="absolute bottom-4 right-3">{overlayActions}</div>
      )}
    </div>
  );
}
