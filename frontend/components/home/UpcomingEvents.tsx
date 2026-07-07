"use client";

import Link from "next/link";
import { useTranslations, useLocale } from "next-intl";
import { ArrowRight, CalendarDays, MapPin } from "lucide-react";
import { Container } from "@/components/common/Container";
import { Reveal } from "@/components/common/Reveal";
import { Badge } from "@/components/ui/badge";
import { upcomingEvents, findCountry } from "@/lib/data";
import { localizedName } from "@/lib/countries";
import type { EventItem, Locale } from "@/lib/types";

/** 近期展会预览：3 张卡，状态徽标。点击进 /events/[id]。数据可由首页传入（接 API），缺省回退 mock。 */
export function UpcomingEvents({ events }: { events?: EventItem[] } = {}) {
  const t = useTranslations("home.events");
  const locale = useLocale() as Locale;
  const items = events ?? upcomingEvents(3);

  return (
    <section className="bg-surface py-20 sm:py-28">
      <Container>
        <Reveal className="flex items-end justify-between gap-4">
          <h2 className="text-3xl font-bold sm:text-4xl">{t("title")}</h2>
          <Link
            href="/events"
            className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-link hover:text-magenta-bright"
          >
            {t("viewAll")}
            <ArrowRight className="size-4" />
          </Link>
        </Reveal>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {items.map((ev) => {
            const country = findCountry(ev.country);
            return (
              <Link
                key={ev.id}
                href={`/events/${ev.id}`}
                className="card-elev group flex h-full flex-col p-6 transition-all duration-200 hover:-translate-y-1 hover:border-cta hover:shadow-glow"
              >
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="outline">{ev.industry}</Badge>
                  <Badge
                    variant={ev.status === "报名中" ? "magenta" : "accent"}
                  >
                    {ev.status}
                  </Badge>
                </div>
                <h3 className="mt-3 line-clamp-2 text-base font-semibold leading-snug text-fg">
                  {ev.title}
                </h3>
                <div className="mt-4 space-y-1.5 text-sm font-medium text-fg-muted">
                  <p className="flex items-center gap-1.5">
                    <MapPin className="size-4 text-fg-muted" />
                    {country?.flag} {ev.city} ·{" "}
                    {country ? localizedName(country, locale) : ev.country}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <CalendarDays className="size-4 text-fg-muted" />
                    {ev.start}
                    {ev.end ? ` — ${ev.end}` : ""}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
