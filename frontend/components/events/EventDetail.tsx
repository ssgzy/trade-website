"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations, useLocale } from "next-intl";
import {
  CalendarDays,
  MapPin,
  Building2,
  Users,
  Globe,
  Share2,
  CalendarPlus,
  Ticket,
} from "lucide-react";
import { Container } from "@/components/common/Container";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CountryChip } from "@/components/common/CountryChip";
import { EventStatusBadge } from "./EventStatusBadge";
import { RegisterDrawer } from "./RegisterDrawer";
import { EventMapLoader } from "./EventMapLoader";
import { toast } from "@/components/ui/toast";
import { findCountry, localizedName } from "@/lib/countries";
import { coverGradient } from "@/lib/gradients";
import { useAppStore } from "@/lib/store";
import type { EventItem, Locale } from "@/lib/types";

export function EventDetail({
  event,
  related,
}: {
  event: EventItem;
  related: EventItem[];
}) {
  const t = useTranslations("event");
  const locale = useLocale() as Locale;
  const role = useAppStore((s) => s.role);
  const country = findCountry(event.country);

  const [open, setOpen] = React.useState(false);
  const [scheduled, setScheduled] = React.useState(false);

  const dateRange = `${event.start}${event.end ? " – " + event.end : ""}`;
  const ctaLabel = role === "demand" ? t("cta.attend") : t("cta.exhibit");
  const scope = event.industries ?? event.industry.split("/");

  const share = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    toast(t("shareCopied"), "info");
  };

  return (
    <>
      {/* 头图 */}
      <div
        className="relative"
        style={{ background: coverGradient("event-" + event.id) }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-base/90 to-base/30" />
        <Container className="relative py-12">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <EventStatusBadge status={event.status} />
                <Badge variant="outline">{event.industry}</Badge>
              </div>
              <h1 className="mt-3 text-2xl font-bold text-fg sm:text-3xl">
                {event.title}
              </h1>
              <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-fg-muted">
                {country && <CountryChip country={country} />}
                <span className="inline-flex items-center gap-1">
                  <MapPin className="size-4 text-fg-faint" />
                  {event.city}
                </span>
                <span className="inline-flex items-center gap-1">
                  <CalendarDays className="size-4 text-fg-faint" />
                  {dateRange}
                </span>
              </div>
            </div>
            <Button
              size="md"
              onClick={() => setOpen(true)}
              disabled={event.status === "已结束"}
            >
              <Ticket className="size-4" />
              {ctaLabel}
            </Button>
          </div>
        </Container>
      </div>

      <Container className="py-8">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
          {/* 左正文 */}
          <div className="space-y-8">
            <Section id="intro" title={t("intro")}>
              <p className="leading-relaxed text-fg-muted">
                {event.intro ?? "—"}
              </p>
            </Section>

            <Section id="organizer" title={t("organizer")}>
              <p className="text-fg-muted">{event.organizer ?? "—"}</p>
            </Section>

            {event.agenda && event.agenda.length > 0 && (
              <Section id="agenda" title={t("agenda")}>
                <ul className="overflow-hidden rounded-lg border border-border">
                  {event.agenda.map((a, i) => (
                    <li
                      key={i}
                      className={
                        "flex gap-4 px-4 py-3 text-sm " +
                        (i % 2 ? "bg-surface" : "")
                      }
                    >
                      <span className="w-24 shrink-0 text-fg-muted">
                        {a.date}
                      </span>
                      <span className="w-14 shrink-0 font-medium text-accent">
                        {a.time}
                      </span>
                      <span className="text-fg">{a.topic}</span>
                    </li>
                  ))}
                </ul>
              </Section>
            )}

            <Section id="scope" title={t("scope")}>
              <div className="flex flex-wrap gap-2">
                {scope.map((s) => (
                  <Badge key={s} variant="outline">
                    {s}
                  </Badge>
                ))}
              </div>
            </Section>

            <Section id="past" title={t("past")}>
              <div className="flex gap-3">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="aspect-video flex-1 rounded-md border border-border"
                    style={{ background: coverGradient(event.id + "past" + i) }}
                    aria-hidden
                  />
                ))}
              </div>
              <p className="mt-2 text-xs text-fg-faint">{t("pastPlaceholder")}</p>
            </Section>
          </div>

          {/* 右侧栏 */}
          <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
            {/* 关键信息 */}
            <div className="rounded-lg border border-border bg-surface p-4">
              <h3 className="mb-3 text-sm font-semibold">{t("keyInfo")}</h3>
              <dl className="space-y-2.5 text-sm">
                <Info icon={CalendarDays} label={t("time")} value={dateRange} />
                <Info
                  icon={MapPin}
                  label={t("location")}
                  value={`${country?.flag ?? ""} ${event.city}${event.venue ? " · " + event.venue : ""}`}
                />
                <Info icon={Building2} label={t("organizer")} value={event.organizer ?? "—"} />
                {event.scale && (
                  <Info icon={Users} label={t("scale")} value={event.scale} />
                )}
                <Info icon={Globe} label={t("website")} value={t("websitePlaceholder")} />
              </dl>
            </div>

            {/* 场馆小地图（单点复用 EventMap） */}
            <EventMapLoader events={[event]} single className="h-44" />

            {/* 分享 / 加入日程 */}
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="flex-1" onClick={share}>
                <Share2 className="size-4" />
                {t("share")}
              </Button>
              <Button
                variant="outline"
                size="sm"
                className={"flex-1 " + (scheduled ? "border-accent text-accent" : "")}
                onClick={() => {
                  setScheduled((v) => !v);
                  if (!scheduled) toast(t("added"), "success");
                }}
              >
                <CalendarPlus className="size-4" />
                {scheduled ? t("added") : t("addSchedule")}
              </Button>
            </div>

            {/* 相关展会 */}
            {related.length > 0 && (
              <div className="rounded-lg border border-border bg-surface p-4">
                <h3 className="mb-3 text-sm font-semibold">{t("related")}</h3>
                <ul className="space-y-2">
                  {related.map((r) => {
                    const rc = findCountry(r.country);
                    return (
                      <li key={r.id}>
                        <Link
                          href={`/events/${r.id}`}
                          className="block rounded-md p-2 transition-colors hover:bg-elevated"
                        >
                          <p className="line-clamp-1 text-sm font-medium text-fg">
                            {r.title}
                          </p>
                          <p className="mt-0.5 text-xs text-fg-muted">
                            {rc?.flag} {r.city} · {r.start}
                          </p>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </aside>
        </div>
      </Container>

      <RegisterDrawer event={event} open={open} onOpenChange={setOpen} />
    </>
  );
}

function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-20">
      <h2 className="mb-3 flex items-center gap-2 text-lg font-bold">
        <span className="h-4 w-1 rounded-pill bg-accent" />
        {title}
      </h2>
      {children}
    </section>
  );
}

function Info({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="flex gap-2">
      <Icon className="mt-0.5 size-4 shrink-0 text-fg-faint" />
      <div className="min-w-0">
        <dt className="text-xs text-fg-faint">{label}</dt>
        <dd className="text-fg">{value}</dd>
      </div>
    </div>
  );
}
