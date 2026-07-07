"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations, useLocale } from "next-intl";
import { List, Map as MapIcon, Sparkles } from "lucide-react";
import { Container } from "@/components/common/Container";
import {
  EventFilters,
  EMPTY_EVENTS_FILTER,
  type EventsFilterState,
} from "./EventFilters";
import { EventList } from "./EventList";
import { EventMapLoader } from "./EventMapLoader";
import { filterEvents } from "@/lib/events";
import { useAppStore } from "@/lib/store";
import { findCountry, localizedName } from "@/lib/countries";
import type { EventItem, Locale } from "@/lib/types";
import { cn } from "@/lib/utils";

type View = "list" | "map";

/** /events 编排：筛选 + 列表/地图视图 + 「我所在地区」横幅。数据由服务端页面传入（接 API）。 */
export function EventsBrowser({ events }: { events: EventItem[] }) {
  const t = useTranslations("events");
  const locale = useLocale() as Locale;
  const countryFilter = useAppStore((s) => s.countryFilter);
  const userCountry = useAppStore((s) => s.userCountry);

  const [filter, setFilter] = React.useState<EventsFilterState>(() => ({
    ...EMPTY_EVENTS_FILTER,
    countries: countryFilter !== "all" ? [countryFilter] : [],
  }));
  const [view, setView] = React.useState<View>("list");

  // Header 国家筛选变化 → 预选联动
  React.useEffect(() => {
    setFilter((f) => ({
      ...f,
      countries: countryFilter !== "all" ? [countryFilter] : [],
    }));
  }, [countryFilter]);

  // 「我所在地区」来源：登录态 userCountry 优先，否则 Header 当前国家
  const regionSource =
    userCountry || (countryFilter !== "all" ? countryFilter : null);
  const useMyRegion = filter.myRegion && !!regionSource;
  const needRegion = filter.myRegion && !regionSource;

  const results = React.useMemo(
    () =>
      filterEvents(
        {
          countries: filter.countries,
          industries: filter.industries,
          statuses: filter.statuses,
          time: filter.time,
          regionSource: useMyRegion ? regionSource : null,
        },
        events,
      ),
    [filter, useMyRegion, regionSource, events],
  );

  const regionCountry = regionSource ? findCountry(regionSource) : undefined;

  return (
    <Container className="py-8">
      {/* 标题 */}
      <header className="text-center">
        <h1 className="text-2xl font-bold sm:text-3xl">{t("title")}</h1>
        <p className="mt-2 text-fg-muted">{t("subtitle")}</p>
      </header>

      {/* 我所在地区横幅 */}
      {useMyRegion && regionCountry && (
        <div className="mt-6 flex items-center gap-2 rounded-lg border border-accent/30 bg-accent/10 px-4 py-3 text-sm">
          <Sparkles className="size-4 shrink-0 text-accent" />
          <span className="text-fg">
            {t("banner", { region: localizedName(regionCountry, locale) })}
          </span>
        </div>
      )}
      {needRegion && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-surface px-4 py-3 text-sm">
          <span className="text-fg-muted">{t("needRegion")}</span>
          <Link
            href="/auth"
            className="font-medium text-link hover:text-magenta-bright"
          >
            {t("setRegion")} →
          </Link>
        </div>
      )}

      <div className="mt-6 flex flex-col gap-6 lg:flex-row">
        {/* 左筛选 */}
        <aside className="lg:w-72 lg:shrink-0">
          <EventFilters filter={filter} onChange={setFilter} />
        </aside>

        {/* 主区 */}
        <div className="min-w-0 flex-1">
          <div className="mb-4 flex items-center justify-between gap-3">
            <p className="text-sm text-fg-muted">
              {t("resultCount", { n: results.length })}
            </p>
            {/* 视图切换 */}
            <div className="inline-flex items-center rounded-pill border border-border bg-surface p-0.5">
              {(["list", "map"] as View[]).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setView(v)}
                  aria-pressed={view === v}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-pill px-3 py-1.5 text-sm font-medium transition-colors",
                    view === v
                      ? "bg-cta text-white"
                      : "text-fg-muted hover:text-fg",
                  )}
                >
                  {v === "list" ? (
                    <List className="size-4" />
                  ) : (
                    <MapIcon className="size-4" />
                  )}
                  {t(`view.${v}`)}
                </button>
              ))}
            </div>
          </div>

          {view === "list" ? (
            <EventList
              events={results}
              regionSource={useMyRegion ? regionSource : null}
            />
          ) : (
            <EventMapLoader events={results} className="h-[420px] sm:h-[560px]" />
          )}
        </div>
      </div>
    </Container>
  );
}
