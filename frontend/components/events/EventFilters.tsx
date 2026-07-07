"use client";

import * as React from "react";
import { useTranslations, useLocale } from "next-intl";
import { MapPinned, Check } from "lucide-react";
import { events } from "@/lib/data";
import { findCountry, localizedName } from "@/lib/countries";
import type { EventStatus, TimeFilter } from "@/lib/events";
import type { Locale } from "@/lib/types";
import { cn } from "@/lib/utils";

export interface EventsFilterState {
  countries: string[];
  industries: string[];
  statuses: EventStatus[];
  time: TimeFilter;
  myRegion: boolean;
}

export const EMPTY_EVENTS_FILTER: EventsFilterState = {
  countries: [],
  industries: [],
  statuses: [],
  time: "all",
  myRegion: false,
};

const STATUSES: EventStatus[] = ["报名中", "即将开始", "已结束"];
const TIMES: TimeFilter[] = ["all", "upcoming", "thisMonth"];

function toggle<T>(arr: T[], v: T): T[] {
  return arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v];
}

/** 派生：事件里出现过的国家 / 行业标签。 */
const EVENT_COUNTRIES = [...new Set(events.map((e) => e.country))];
const EVENT_INDUSTRIES = [
  ...new Set(
    events.flatMap((e) => [
      ...e.industry.split("/"),
      ...(e.industries ?? []),
    ]),
  ),
].filter(Boolean);

/** 筛选条：国家/时间/行业/状态 + 「仅看我所在地区」开关。受控。 */
export function EventFilters({
  filter,
  onChange,
}: {
  filter: EventsFilterState;
  onChange: (f: EventsFilterState) => void;
}) {
  const t = useTranslations("events");
  const locale = useLocale() as Locale;

  return (
    <div className="space-y-4 rounded-lg border border-border bg-surface p-4">
      {/* 我所在地区开关 */}
      <button
        type="button"
        onClick={() => onChange({ ...filter, myRegion: !filter.myRegion })}
        aria-pressed={filter.myRegion}
        className={cn(
          "flex w-full items-center justify-between rounded-md border px-3 py-2.5 text-sm font-medium transition-colors",
          filter.myRegion
            ? "border-cta bg-cta/10 text-fg"
            : "border-border text-fg-muted hover:text-fg",
        )}
      >
        <span className="flex items-center gap-2">
          <MapPinned className="size-4" />
          {t("filter.myRegion")}
        </span>
        <span
          className={cn(
            "flex size-4 items-center justify-center rounded border",
            filter.myRegion ? "border-cta bg-cta text-white" : "border-border",
          )}
        >
          {filter.myRegion && <Check className="size-3" />}
        </span>
      </button>

      <Group title={t("filter.time")}>
        {TIMES.map((tm) => (
          <Chip
            key={tm}
            active={filter.time === tm}
            onClick={() => onChange({ ...filter, time: tm })}
          >
            {t(`time.${tm}`)}
          </Chip>
        ))}
      </Group>

      <Group title={t("filter.status")}>
        {STATUSES.map((s) => (
          <Chip
            key={s}
            active={filter.statuses.includes(s)}
            onClick={() =>
              onChange({ ...filter, statuses: toggle(filter.statuses, s) })
            }
          >
            {t(`status.${s}`)}
          </Chip>
        ))}
      </Group>

      <Group title={t("filter.country")}>
        {EVENT_COUNTRIES.map((code) => {
          const c = findCountry(code);
          if (!c) return null;
          return (
            <Chip
              key={code}
              active={filter.countries.includes(code)}
              onClick={() =>
                onChange({ ...filter, countries: toggle(filter.countries, code) })
              }
            >
              {c.flag} {localizedName(c, locale)}
            </Chip>
          );
        })}
      </Group>

      <Group title={t("filter.industry")}>
        {EVENT_INDUSTRIES.map((ind) => (
          <Chip
            key={ind}
            active={filter.industries.includes(ind)}
            onClick={() =>
              onChange({ ...filter, industries: toggle(filter.industries, ind) })
            }
          >
            {ind}
          </Chip>
        ))}
      </Group>

      <button
        type="button"
        onClick={() => onChange(EMPTY_EVENTS_FILTER)}
        className="text-xs text-link hover:text-magenta-bright"
      >
        {t("filter.reset")}
      </button>
    </div>
  );
}

function Group({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <p className="text-xs font-medium uppercase tracking-wide text-fg-faint">
        {title}
      </p>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </div>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "rounded-pill border px-2.5 py-1 text-xs transition-colors",
        active
          ? "border-cta bg-cta/15 text-fg"
          : "border-border text-fg-muted hover:text-fg",
      )}
    >
      {children}
    </button>
  );
}
