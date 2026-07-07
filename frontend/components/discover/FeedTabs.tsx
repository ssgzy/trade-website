"use client";

import { useTranslations } from "next-intl";
import { FEED_TABS, type FeedTab } from "./categories";
import { cn } from "@/lib/utils";

/** 悬浮分类 Tab：品红下划线选中态，直播红点。 */
export function FeedTabs({
  value,
  onChange,
}: {
  value: FeedTab;
  onChange: (tab: FeedTab) => void;
}) {
  const t = useTranslations("discover.tab");

  return (
    <div
      role="tablist"
      aria-label="discover categories"
      className="flex items-center gap-1 overflow-x-auto no-scrollbar rounded-pill border border-white/10 bg-black/40 px-1.5 py-1 backdrop-blur-md"
    >
      {FEED_TABS.map((tab) => {
        const active = tab === value;
        const isLive = tab === "live";
        return (
          <button
            key={tab}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab)}
            className={cn(
              "relative inline-flex shrink-0 items-center gap-1.5 rounded-pill px-3.5 py-1.5 text-sm font-medium transition-colors",
              active ? "text-white" : "text-white/60 hover:text-white",
            )}
          >
            {isLive && (
              <span className="size-1.5 rounded-full bg-red-500" />
            )}
            {t(tab)}
            {active && (
              <span className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-pill bg-cta" />
            )}
          </button>
        );
      })}
    </div>
  );
}
