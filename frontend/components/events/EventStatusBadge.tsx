"use client";

import { useTranslations } from "next-intl";
import type { EventItem } from "@/lib/types";
import { cn } from "@/lib/utils";

/** 状态徽标：报名中=品红 / 即将开始=金 / 已结束=灰。列表+详情复用。 */
export function EventStatusBadge({
  status,
  className,
}: {
  status: EventItem["status"];
  className?: string;
}) {
  const t = useTranslations("events.status");
  const styles: Record<EventItem["status"], string> = {
    报名中: "bg-cta/15 text-magenta-bright",
    即将开始: "bg-accent/15 text-accent",
    已结束: "bg-elevated text-fg-faint",
  };
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-pill px-2 py-0.5 text-xs font-medium",
        styles[status],
        className,
      )}
    >
      {t(status)}
    </span>
  );
}
