import { events } from "./data";
import { findCountry } from "./countries";
import type { EventItem, Region } from "./types";

export { events };

/** 演示用"今天"，与全局 currentDate 对齐（2026-05-30）。 */
export const TODAY = "2026-05-30";

export type EventStatus = EventItem["status"];
export type TimeFilter = "all" | "upcoming" | "thisMonth";

export function getEvent(id: string): EventItem | undefined {
  return events.find((e) => e.id === id);
}

export function eventRegion(e: EventItem): Region | undefined {
  return findCountry(e.country)?.region;
}

/** 状态排序权重：报名中/即将开始在前，已结束沉底。 */
const STATUS_ORDER: Record<EventStatus, number> = {
  报名中: 0,
  即将开始: 1,
  已结束: 2,
};

/** 默认排序：未结束按开始日期升序在前，已结束沉底（按日期降序）。 */
export function sortEvents(list: EventItem[]): EventItem[] {
  return [...list].sort((a, b) => {
    if (STATUS_ORDER[a.status] !== STATUS_ORDER[b.status]) {
      return STATUS_ORDER[a.status] - STATUS_ORDER[b.status];
    }
    if (a.status === "已结束") return b.start.localeCompare(a.start);
    return a.start.localeCompare(b.start);
  });
}

export interface EventFilter {
  countries?: string[] | null;
  industries?: string[] | null;
  statuses?: EventStatus[] | null;
  time?: TimeFilter;
  /** 「我所在地区」来源国（先按国家、无则按同 region 匹配） */
  regionSource?: string | null;
}

export function filterEvents(f: EventFilter = {}, source: EventItem[] = events): EventItem[] {
  const { countries, industries, statuses, time, regionSource } = f;
  const sourceRegion = regionSource
    ? findCountry(regionSource)?.region
    : undefined;

  const list = source.filter((e) => {
    if (countries && countries.length && !countries.includes(e.country))
      return false;
    if (statuses && statuses.length && !statuses.includes(e.status))
      return false;
    if (industries && industries.length) {
      const tags = [e.industry, ...(e.industries ?? [])].join(" ");
      if (!industries.some((ind) => tags.includes(ind))) return false;
    }
    if (time === "upcoming" && e.status === "已结束") return false;
    if (time === "thisMonth" && e.start.slice(0, 7) !== TODAY.slice(0, 7))
      return false;
    if (regionSource) {
      // 先按国家精确匹配，无则按同 region
      const sameCountry = e.country === regionSource;
      const sameRegion =
        sourceRegion && findCountry(e.country)?.region === sourceRegion;
      if (!sameCountry && !sameRegion) return false;
    }
    return true;
  });

  return sortEvents(list);
}

/** 按起始月份分组（YYYY-MM → events）。 */
export function groupByMonth(
  list: EventItem[],
): { month: string; items: EventItem[] }[] {
  const map = new Map<string, EventItem[]>();
  for (const e of sortEvents(list)) {
    const key = e.start.slice(0, 7);
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(e);
  }
  return [...map.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([month, items]) => ({ month, items }));
}

/** 同 region 的展会（按区域聚合）。 */
export function byRegion(region: Region): EventItem[] {
  return events.filter((e) => eventRegion(e) === region);
}

/** 相关展会：同国家优先，其次同行业，排除自身。 */
export function relatedEvents(e: EventItem, n = 3): EventItem[] {
  return events
    .filter((x) => x.id !== e.id)
    .map((x) => ({
      x,
      score: (x.country === e.country ? 2 : 0) + (x.industry === e.industry ? 1 : 0),
    }))
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, n)
    .map((s) => s.x);
}

/** 「我所在地区」来源命中（用于列表"在地"标记）。 */
export function isLocalEvent(e: EventItem, regionSource: string | null): boolean {
  if (!regionSource) return false;
  if (e.country === regionSource) return true;
  const src = findCountry(regionSource)?.region;
  return !!src && findCountry(e.country)?.region === src;
}
