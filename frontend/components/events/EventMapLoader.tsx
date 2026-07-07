"use client";

import dynamic from "next/dynamic";
import { MapPin } from "lucide-react";
import { ErrorBoundary } from "@/components/common/ErrorBoundary";
import type { EventItem } from "@/lib/types";
import { cn } from "@/lib/utils";

// Leaflet 仅客户端加载（依赖 window），SSR 用占位
const EventMap = dynamic(() => import("./EventMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-elevated">
      <MapPin className="size-6 animate-pulse text-fg-faint" />
    </div>
  ),
});

/** 地图加载壳：统一容器（圆角 + 边框 + 高度），内部懒加载 Leaflet。 */
export function EventMapLoader({
  events,
  single = false,
  className,
}: {
  events: EventItem[];
  single?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-lg border border-border bg-elevated",
        className,
      )}
    >
      <ErrorBoundary
        fallback={
          <div className="flex h-full w-full items-center justify-center bg-elevated text-xs text-fg-faint">
            <MapPin className="mr-1.5 size-4" /> 地图暂不可用
          </div>
        }
      >
        <EventMap events={events} single={single} className="h-full w-full" />
      </ErrorBoundary>
    </div>
  );
}
