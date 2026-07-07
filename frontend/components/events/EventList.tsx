"use client";

import { useTranslations } from "next-intl";
import { EventRow } from "./EventRow";
import { EmptyState } from "@/components/market/EmptyState";
import { isLocalEvent } from "@/lib/events";
import type { EventItem } from "@/lib/types";

/** 列表视图：CFP 风事件行 + 空态。 */
export function EventList({
  events,
  regionSource,
}: {
  events: EventItem[];
  regionSource: string | null;
}) {
  const t = useTranslations("events.empty");

  if (events.length === 0) {
    return <EmptyState title={t("title")} desc={t("desc")} />;
  }

  return (
    <div className="space-y-3">
      {events.map((e) => (
        <EventRow key={e.id} event={e} local={isLocalEvent(e, regionSource)} />
      ))}
    </div>
  );
}
