"use client";

import { useTranslations } from "next-intl";
import type { NewsCategory } from "@/lib/types";
import { cn } from "@/lib/utils";

const CAT_STYLE: Record<NewsCategory, string> = {
  公告: "bg-cta/15 text-magenta-bright", // 品红
  政策: "bg-accent/15 text-accent", // 金
  资讯: "bg-elevated text-fg-muted", // 中性
  活动: "bg-cta/10 text-magenta-bright", // 品红浅
};

/** 资讯分类标签（cat→色）。列表+详情复用。 */
export function NewsCatBadge({
  cat,
  className,
}: {
  cat: NewsCategory;
  className?: string;
}) {
  const t = useTranslations("notifCat");
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-pill px-2 py-0.5 text-xs font-medium",
        CAT_STYLE[cat],
        className,
      )}
    >
      {t(cat)}
    </span>
  );
}
