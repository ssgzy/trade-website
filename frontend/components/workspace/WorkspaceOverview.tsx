"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import {
  ShoppingCart,
  MessageSquare,
  Bookmark,
  Store,
  PlaySquare,
  Package,
  Sparkles,
  Upload,
  ArrowRight,
  type LucideIcon,
} from "lucide-react";
import { useCountUp } from "@/lib/hooks/useCountUp";
import { useDemoStore } from "@/lib/demo-store";
import { SELLER_USER } from "@/lib/demo-data";
import { getProduct, getSupplier, getVideosBySupplier, getProductsBySupplier } from "@/lib/catalog";
import type { Inquiry, Order, Role } from "@/lib/types";

const SHOP_ID = SELLER_USER.supplierId!;

export function WorkspaceOverview({
  role,
  orders,
  inquiries,
}: {
  role: Role;
  orders: Order[];
  inquiries: Inquiry[];
}) {
  const t = useTranslations("workspace");
  const tStage = useTranslations("trade.stage");
  // 收藏/关注仍为二期演示态（无后端），保留 demo store
  const favorites = useDemoStore((s) => s.favorites);
  const follows = useDemoStore((s) => s.follows);

  const activeOrders = orders.filter((o) => o.stage !== "completed").length;
  const isBuyer = role === "demand";

  // 询盘已按 token 角色 scope：买家=自己发的、卖家=收到的
  const kpis: { label: string; value: number; icon: LucideIcon }[] = isBuyer
    ? [
        { label: t("kpi.activeOrders"), value: activeOrders, icon: ShoppingCart },
        {
          label: t("kpi.pendingInquiries"),
          value: inquiries.filter((q) => q.status === "pending").length,
          icon: MessageSquare,
        },
        { label: t("kpi.favorites"), value: favorites.length, icon: Bookmark },
        { label: t("kpi.follows"), value: follows.length, icon: Store },
      ]
    : [
        { label: t("kpi.activeOrders"), value: activeOrders, icon: ShoppingCart },
        {
          label: t("kpi.receivedInquiries"),
          value: inquiries.length,
          icon: MessageSquare,
        },
        { label: t("kpi.myVideos"), value: getVideosBySupplier(SHOP_ID).length, icon: PlaySquare },
        { label: t("kpi.myProducts"), value: getProductsBySupplier(SHOP_ID).length, icon: Package },
      ];

  // 最近动态：订单 + 询盘按日期降序
  const recent = [
    ...orders.map((o) => ({
      time: o.updatedAt,
      text: `${o.title} · ${tStage(o.stage)}`,
      href: `/trade?order=${o.id}`,
    })),
    ...inquiries.slice(0, 4).map((q) => ({
      time: q.createdAt,
      text: `${getProduct(q.productId ?? "")?.title ?? getSupplier(q.supplierId)?.name ?? ""} · ${t(`inquiry.status.${q.status}`)}`,
      href: "/workspace",
    })),
  ]
    .sort((a, b) => b.time.localeCompare(a.time))
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* KPI */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {kpis.map((k) => (
          <KpiCard key={k.label} {...k} />
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        {/* 最近动态 */}
        <div className="rounded-lg border border-border bg-surface p-4">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
            <span className="h-3.5 w-1 rounded-pill bg-accent" />
            {t("recent")}
          </h3>
          <ul className="space-y-1">
            {recent.map((r, i) => (
              <li key={i}>
                <Link
                  href={r.href}
                  className="flex items-center gap-3 rounded-md p-2 text-sm transition-colors hover:bg-elevated"
                >
                  <span className="size-2 shrink-0 rounded-full bg-cta" />
                  <span className="min-w-0 flex-1 truncate text-fg">{r.text}</span>
                  <span className="shrink-0 text-xs text-fg-faint">{r.time}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* 快捷入口 */}
        <div className="rounded-lg border border-border bg-surface p-4">
          <h3 className="mb-3 text-sm font-semibold">{t("quick.title")}</h3>
          <div className="space-y-2">
            {isBuyer ? (
              <>
                <QuickLink href="/market" icon={Store} label={t("quick.market")} />
                <QuickLink href="/match" icon={Sparkles} label={t("quick.match")} />
              </>
            ) : (
              <>
                <QuickLink href="/discover" icon={Upload} label={t("quick.upload")} />
                <QuickLink href="/market" icon={Package} label={t("quick.publish")} />
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function KpiCard({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: number;
  icon: LucideIcon;
}) {
  const [ref, v] = useCountUp(value);
  return (
    <div className="rounded-lg border border-border bg-surface p-4">
      <Icon className="size-5 text-accent" />
      <span ref={ref} className="stat-number mt-2 block text-2xl font-bold">
        {v}
      </span>
      <p className="mt-0.5 truncate text-xs text-fg-muted">{label}</p>
    </div>
  );
}

function QuickLink({
  href,
  icon: Icon,
  label,
}: {
  href: string;
  icon: LucideIcon;
  label: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-2.5 rounded-md border border-border px-3 py-2.5 text-sm text-fg transition-colors hover:border-cta"
    >
      <Icon className="size-4 text-magenta-bright" />
      <span className="flex-1">{label}</span>
      <ArrowRight className="size-4 text-fg-faint" />
    </Link>
  );
}
