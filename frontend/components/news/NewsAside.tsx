"use client";

import Link from "next/link";
import { useTranslations, useLocale } from "next-intl";
import { CalendarDays, ArrowRight } from "lucide-react";
import { getHot } from "@/lib/news";
import { upcomingEvents } from "@/lib/data";
import { findCountry, localizedName } from "@/lib/countries";
import type { EventItem, Locale, NewsItem } from "@/lib/types";

/** 右侧栏：热门/最新 5 条 + 近期展会 2 条（引流 /events）。数据可由父级传入（接 API），缺省回退 mock。 */
export function NewsAside({
  hot: hotProp,
  events: eventsProp,
}: {
  hot?: NewsItem[];
  events?: EventItem[];
} = {}) {
  const t = useTranslations("news.aside");
  const locale = useLocale() as Locale;
  const hot = hotProp ?? getHot(5);
  const events = eventsProp ?? upcomingEvents(2);

  return (
    <div className="space-y-4">
      {/* 热门 / 最新 */}
      <div className="rounded-lg border border-border bg-surface p-4">
        <h3 className="mb-3 text-sm font-semibold">{t("hot")}</h3>
        <ol className="space-y-2.5">
          {hot.map((a, i) => (
            <li key={a.id}>
              <Link
                href={`/news/${a.id}`}
                className="flex gap-2.5 text-sm transition-colors hover:text-magenta-bright"
              >
                <span className="font-bold text-accent">{i + 1}</span>
                <span className="min-w-0">
                  <span className="line-clamp-2 text-fg">{a.title}</span>
                  <span className="text-xs text-fg-faint">{a.date}</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </div>

      {/* 近期展会 */}
      <div className="rounded-lg border border-border bg-surface p-4">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold">{t("upcomingEvents")}</h3>
          <Link
            href="/events"
            className="inline-flex items-center gap-0.5 text-xs text-link hover:text-magenta-bright"
          >
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
        <ul className="space-y-2.5">
          {events.map((e) => {
            const c = findCountry(e.country);
            return (
              <li key={e.id}>
                <Link
                  href={`/events/${e.id}`}
                  className="block rounded-md p-2 transition-colors hover:bg-elevated"
                >
                  <p className="line-clamp-1 text-sm font-medium text-fg">
                    {e.title}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-fg-muted">
                    <CalendarDays className="size-3.5 text-fg-faint" />
                    {c?.flag} {e.city} · {e.start}
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
