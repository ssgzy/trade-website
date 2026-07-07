"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { ArrowRight, Building2, MapPin } from "lucide-react";
import { CountryChip } from "@/components/common/CountryChip";
import { Badge } from "@/components/ui/badge";
import { EventStatusBadge } from "./EventStatusBadge";
import { findCountry } from "@/lib/countries";
import type { EventItem, Locale } from "@/lib/types";
import { cn } from "@/lib/utils";

const LOCALE_TAG: Record<Locale, string> = {
  zh: "zh-CN",
  ru: "ru-RU",
  en: "en-US",
};

/** CFP 风事件行：日期块 + 名称 + 城市国旗 + 行业 + 主办 + 状态 + 详情。整行进详情。 */
export function EventRow({
  event,
  local = false,
}: {
  event: EventItem;
  local?: boolean;
}) {
  const t = useTranslations("events.row");
  const locale = useLocale() as Locale;
  const country = findCountry(event.country);

  const d = new Date(event.start + "T00:00:00");
  const day = d.getDate();
  const month = d.toLocaleDateString(LOCALE_TAG[locale], { month: "short" });
  const dateRange = `${event.start}${event.end ? " – " + event.end : ""}`;

  return (
    <Link
      href={`/events/${event.id}`}
      className={cn(
        "group flex items-stretch gap-4 rounded-lg border border-border bg-surface p-4 transition-all hover:border-cta hover:shadow-glow",
        local && "border-l-4 border-l-accent",
      )}
    >
      {/* 日期块 */}
      <div className="flex w-14 shrink-0 flex-col items-center justify-center rounded-md bg-elevated py-2">
        <span className="text-xl font-bold leading-none text-accent">{day}</span>
        <span className="mt-1 text-[11px] uppercase text-fg-muted">{month}</span>
      </div>

      {/* 主体信息 */}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-semibold text-fg group-hover:text-magenta-bright">
            {event.title}
          </h3>
          {local && <Badge variant="accent">{t("local")}</Badge>}
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-fg-muted">
          {country && <CountryChip country={country} />}
          <span className="inline-flex items-center gap-1">
            <MapPin className="size-3.5 text-fg-faint" />
            {event.city}
          </span>
          <span>·</span>
          <span>{dateRange}</span>
          <Badge variant="outline">{event.industry}</Badge>
          {event.organizer && (
            <span className="inline-flex items-center gap-1">
              <Building2 className="size-3.5 text-fg-faint" />
              <span className="truncate">{event.organizer}</span>
            </span>
          )}
        </div>
      </div>

      {/* 右侧状态 + 详情 */}
      <div className="flex shrink-0 flex-col items-end justify-between gap-2">
        <EventStatusBadge status={event.status} />
        <span className="inline-flex items-center gap-1 text-sm font-medium text-link group-hover:text-magenta-bright">
          <span className="hidden sm:inline">{t("detail")}</span>
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}
