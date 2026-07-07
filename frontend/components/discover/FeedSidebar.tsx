"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import {
  Sparkles,
  Factory,
  Cog,
  FlaskConical,
  Radio,
  PanelLeftClose,
  PanelLeftOpen,
  type LucideIcon,
} from "lucide-react";
import { FEED_TABS, type FeedTab } from "./categories";
import { cn } from "@/lib/utils";

const ICONS: Record<FeedTab, LucideIcon> = {
  recommend: Sparkles,
  factory: Factory,
  line: Cog,
  test: FlaskConical,
  live: Radio,
};

/** 桌面左侧可折叠分类侧栏（与顶部 Tab 同步）。 */
export function FeedSidebar({
  value,
  onChange,
  counts,
}: {
  value: FeedTab;
  onChange: (tab: FeedTab) => void;
  counts: Record<FeedTab, number>;
}) {
  const t = useTranslations("discover.tab");
  const [collapsed, setCollapsed] = React.useState(false);

  return (
    <aside
      className={cn(
        "flex flex-col gap-1 rounded-lg border border-white/10 bg-black/30 p-2 transition-all",
        collapsed ? "w-14" : "w-48",
      )}
    >
      <button
        type="button"
        onClick={() => setCollapsed((c) => !c)}
        aria-label={collapsed ? "expand" : "collapse"}
        className="mb-1 flex h-9 items-center justify-center rounded-md text-white/60 hover:bg-white/5 hover:text-white"
      >
        {collapsed ? (
          <PanelLeftOpen className="size-5" />
        ) : (
          <PanelLeftClose className="size-5" />
        )}
      </button>

      {FEED_TABS.map((tab) => {
        const Icon = ICONS[tab];
        const active = tab === value;
        return (
          <button
            key={tab}
            onClick={() => onChange(tab)}
            aria-current={active}
            title={t(tab)}
            className={cn(
              "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
              active
                ? "bg-cta/15 text-white"
                : "text-white/60 hover:bg-white/5 hover:text-white",
              collapsed && "justify-center px-0",
            )}
          >
            <span className="relative">
              <Icon
                className={cn("size-5", active && "text-magenta-bright")}
              />
              {tab === "live" && (
                <span className="absolute -right-0.5 -top-0.5 size-1.5 rounded-full bg-red-500" />
              )}
            </span>
            {!collapsed && (
              <>
                <span className="flex-1 text-left">{t(tab)}</span>
                <span className="text-xs text-white/40">{counts[tab]}</span>
              </>
            )}
          </button>
        );
      })}
    </aside>
  );
}
