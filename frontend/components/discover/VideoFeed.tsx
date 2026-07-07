"use client";

import * as React from "react";
import { useTranslations, useLocale } from "next-intl";
import { useReducedMotion } from "framer-motion";
import { BadgeCheck, Package } from "lucide-react";
import { VideoCard } from "@/components/common/VideoCard";
import { VideoActions } from "./VideoActions";
import { FeedSidebar } from "./FeedSidebar";
import { EmptyState } from "@/components/market/EmptyState";
import { FEED_TABS, filterVideos, type FeedTab } from "./categories";
import { useAppStore } from "@/lib/store";
import { useMediaQuery } from "@/lib/hooks/useMediaQuery";
import { useActiveVideo } from "@/lib/hooks/useActiveVideo";
import { getSupplier, getProduct } from "@/lib/data";
import { findCountry, localizedName } from "@/lib/countries";
import { coverGradient } from "@/lib/gradients";
import type { Video, Locale } from "@/lib/types";

export function VideoFeed({
  videos,
  activeTab,
  onTabChange,
  onInquiry,
}: {
  videos: Video[];
  activeTab: FeedTab;
  onTabChange: (tab: FeedTab) => void;
  onInquiry: (video: Video) => void;
}) {
  const t = useTranslations("discover");
  const countryFilter = useAppStore((s) => s.countryFilter);
  const reduced = !!useReducedMotion();
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const scrollRef = React.useRef<HTMLDivElement>(null);

  const filtered = React.useMemo(
    () => filterVideos(videos, activeTab, countryFilter),
    [videos, activeTab, countryFilter],
  );
  const counts = React.useMemo(
    () =>
      Object.fromEntries(
        FEED_TABS.map((tab) => [
          tab,
          filterVideos(videos, tab, countryFilter).length,
        ]),
      ) as Record<FeedTab, number>,
    [videos, countryFilter],
  );

  // 布局切换或列表变化时重建观察
  const idsKey = `${isDesktop}:${filtered.map((v) => v.id).join(",")}`;
  const activeId = useActiveVideo(scrollRef, idsKey);
  const activeVideo = filtered.find((v) => v.id === activeId) ?? filtered[0];

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const items = Array.from(
      scrollRef.current?.querySelectorAll<HTMLElement>("[data-vid]") ?? [],
    );
    const idx = items.findIndex((el) => el.dataset.vid === activeVideo?.id);
    const nextIdx = e.key === "ArrowDown" ? idx + 1 : idx - 1;
    items[nextIdx]?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
  };

  if (filtered.length === 0) {
    return (
      <div className="flex h-full items-center justify-center px-4">
        <div className="w-full max-w-sm">
          <EmptyState title={t("empty")} />
        </div>
      </div>
    );
  }

  // ---------- 桌面：三栏 ----------
  if (isDesktop) {
    return (
      <div className="mx-auto flex h-full max-w-6xl gap-4 px-4">
        <div className="shrink-0 pt-20">
          <FeedSidebar value={activeTab} onChange={onTabChange} counts={counts} />
        </div>

        <div
          ref={scrollRef}
          tabIndex={0}
          onKeyDown={onKeyDown}
          aria-label="video feed"
          className="relative flex-1 snap-y snap-mandatory overflow-y-auto overscroll-contain no-scrollbar focus:outline-none"
        >
          {filtered.map((v) => (
            <div
              key={v.id}
              data-vid={v.id}
              className="flex h-full snap-start items-center justify-center py-3"
            >
              <div className="aspect-[9/16] h-full max-h-full">
                <VideoCard
                  variant="feed"
                  video={v}
                  supplier={getSupplier(v.supplierId)}
                  active={v.id === activeId}
                  reduced={reduced}
                  rounded
                />
              </div>
            </div>
          ))}
        </div>

        <div className="flex w-64 shrink-0 flex-col gap-4 pt-20">
          {activeVideo && (
            <ActiveInfoPanel video={activeVideo} onInquiry={onInquiry} />
          )}
        </div>
      </div>
    );
  }

  // ---------- 移动：满屏上下滑 ----------
  return (
    <div
      ref={scrollRef}
      tabIndex={0}
      onKeyDown={onKeyDown}
      aria-label="video feed"
      className="h-full snap-y snap-mandatory overflow-y-auto overscroll-contain no-scrollbar focus:outline-none"
    >
      {filtered.map((v) => (
        <div key={v.id} data-vid={v.id} className="h-full w-full snap-start">
          <VideoCard
            variant="feed"
            video={v}
            supplier={getSupplier(v.supplierId)}
            active={v.id === activeId}
            reduced={reduced}
            rounded={false}
            overlayActions={
              <VideoActions
                video={v}
                supplier={getSupplier(v.supplierId)}
                onInquiry={() => onInquiry(v)}
              />
            }
          />
        </div>
      ))}
    </div>
  );
}

/** 桌面右栏：当前视频的供应商/商品信息卡 + 操作列。 */
function ActiveInfoPanel({
  video,
  onInquiry,
}: {
  video: Video;
  onInquiry: (video: Video) => void;
}) {
  const t = useTranslations("discover");
  const locale = useLocale() as Locale;
  const supplier = getSupplier(video.supplierId);
  const product = video.productId ? getProduct(video.productId) : undefined;
  const country = findCountry(video.country);

  return (
    <>
      <div className="rounded-lg border border-white/10 bg-black/30 p-4">
        <div className="flex items-center gap-2">
          <span className="truncate text-sm font-semibold text-white">
            {supplier?.name ?? video.country}
          </span>
          {supplier?.verified && (
            <BadgeCheck className="size-4 shrink-0 text-accent" />
          )}
        </div>
        {country && (
          <span className="mt-2 inline-flex items-center gap-1 rounded-pill bg-white/10 px-2 py-0.5 text-[11px] text-white/85">
            {country.flag} {localizedName(country, locale)}
          </span>
        )}
        <p className="mt-3 line-clamp-3 text-sm text-white/80">{video.title}</p>

        {product && (
          <a
            href={`/market/${product.id}`}
            className="mt-4 flex items-center gap-3 rounded-md border border-white/10 p-2.5 transition-colors hover:border-cta"
          >
            <span
              className="flex size-11 items-center justify-center rounded-md"
              style={{ background: coverGradient(product.id) }}
            >
              <Package className="size-5 text-white/80" />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-xs font-medium text-white">
                {product.title}
              </span>
              <span className="text-xs text-accent">{product.priceRange}</span>
            </span>
          </a>
        )}
      </div>

      <div className="flex justify-center rounded-lg border border-white/10 bg-black/30 p-4">
        <VideoActions
          video={video}
          supplier={supplier}
          onInquiry={() => onInquiry(video)}
        />
      </div>
    </>
  );
}
