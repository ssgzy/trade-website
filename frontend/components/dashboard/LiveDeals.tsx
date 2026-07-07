"use client";

import { useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";
import { liveDeals } from "@/lib/dashboard";

/** 右3：实时撮合滚动列表（竖向 marquee，hover 暂停，reduced-motion 静态）。 */
export function LiveDeals() {
  const t = useTranslations("dash");
  const loop = [...liveDeals, ...liveDeals]; // 复制实现无缝滚动

  return (
    <div className="relative h-[210px] overflow-hidden">
      <ul className="marquee-track-y space-y-1.5">
        {loop.map((d, i) => (
          <li
            key={i}
            className="flex items-center justify-between gap-2 rounded-md border border-white/5 bg-white/[0.02] px-2.5 py-2 text-xs"
          >
            <span className="flex min-w-0 items-center gap-1 text-fg">
              <span className="truncate">{d.from}</span>
              <ArrowRight className="size-3 shrink-0 text-magenta-bright" />
              <span className="truncate">{d.to}</span>
            </span>
            <span className="shrink-0 text-fg-muted">{d.category}</span>
            <span className="shrink-0 font-semibold text-accent">
              {d.amount}
              <span className="ml-1 font-normal text-fg-faint">
                {t("deal.closed")}
              </span>
            </span>
          </li>
        ))}
      </ul>
      {/* 顶/底渐隐 */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-6 bg-gradient-to-b from-base to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-6 bg-gradient-to-t from-base to-transparent" />
    </div>
  );
}
