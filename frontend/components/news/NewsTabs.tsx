"use client";

import { useTranslations } from "next-intl";
import { NEWS_CATEGORIES } from "@/lib/news";
import type { NewsCategory } from "@/lib/types";
import { cn } from "@/lib/utils";

export type NewsTab = NewsCategory | "all";
const TABS: NewsTab[] = ["all", ...NEWS_CATEGORIES];

/** 分类 Tab：全部/平台公告/政策法规/行业资讯/活动，品红下划线。 */
export function NewsTabs({
  value,
  onChange,
}: {
  value: NewsTab;
  onChange: (tab: NewsTab) => void;
}) {
  const t = useTranslations("news.tab");
  return (
    <div className="flex items-center gap-1 overflow-x-auto no-scrollbar border-b border-border">
      {TABS.map((tab) => {
        const active = tab === value;
        return (
          <button
            key={tab}
            type="button"
            onClick={() => onChange(tab)}
            aria-selected={active}
            className={cn(
              "relative shrink-0 whitespace-nowrap px-3 py-2.5 text-sm font-medium transition-colors",
              active ? "text-fg" : "text-fg-muted hover:text-fg",
            )}
          >
            {t(tab)}
            {active && (
              <span className="absolute inset-x-3 -bottom-px h-0.5 rounded-pill bg-cta" />
            )}
          </button>
        );
      })}
    </div>
  );
}
