"use client";

import * as React from "react";
import { useTranslations, useLocale } from "next-intl";
import {
  LayoutDashboard,
  MessageSquare,
  ShoppingCart,
  Bookmark,
  Store,
  Sparkles,
  CalendarDays,
  PlaySquare,
  Package,
  Inbox,
  BarChart3,
  Settings,
  type LucideIcon,
} from "lucide-react";
import { Container } from "@/components/common/Container";
import { Badge } from "@/components/ui/badge";
import { CountryChip } from "@/components/common/CountryChip";
import { WorkspaceOverview } from "./WorkspaceOverview";
import { SettingsPanel } from "./SettingsPanel";
import { ShopData } from "./ShopData";
import {
  WsInquiryList,
  WsReceivedInquiries,
  WsOrderList,
  WsFavorites,
  WsFollows,
  WsDemands,
  WsMyEvents,
  WsMyVideos,
  WsMyProducts,
} from "./WorkspaceLists";
import { LoginGate } from "@/components/common/LoginGate";
import { useAppStore } from "@/lib/store";
import { listInquiries, listOrders } from "@/lib/api";
import { findCountry } from "@/lib/countries";
import { coverGradient } from "@/lib/gradients";
import type { DemoUser, Inquiry, Locale, Order, Role } from "@/lib/types";
import { cn } from "@/lib/utils";

interface Module {
  key: string;
  icon: LucideIcon;
  render: () => React.ReactNode;
}

interface WsData {
  orders: Order[];
  inquiries: Inquiry[];
}

export function WorkspaceClient() {
  const t = useTranslations("workspace");
  const locale = useLocale() as Locale;
  const role = useAppStore((s) => s.role);
  const currentUser = useAppStore((s) => s.currentUser);

  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  const [active, setActive] = React.useState("overview");
  // 角色切换时回到概览（买卖模块不同）
  React.useEffect(() => setActive("overview"), [role]);

  // 我的订单 + 询盘（按 token 角色 scope）
  const [data, setData] = React.useState<WsData>({ orders: [], inquiries: [] });
  const [loading, setLoading] = React.useState(true);
  const loggedIn = !!currentUser;

  const reload = React.useCallback(() => {
    if (!loggedIn) {
      setLoading(false);
      return;
    }
    setLoading(true);
    Promise.all([listOrders(), listInquiries(role === "demand")])
      .then(([orders, inquiries]) => setData({ orders, inquiries }))
      .catch(() => setData({ orders: [], inquiries: [] }))
      .finally(() => setLoading(false));
  }, [loggedIn, role]);

  React.useEffect(() => {
    if (mounted) reload();
  }, [mounted, reload]);

  if (!mounted) return <WorkspaceSkeleton />;
  if (!loggedIn) return <LoginGate />;
  if (loading) return <WorkspaceSkeleton />;

  const user = currentUser!;
  const country = findCountry(user.country);

  const modules: Module[] = buildModules(role, data, reload, user);
  const current = modules.find((m) => m.key === active) ?? modules[0];

  return (
    <Container className="py-8">
      {/* 欢迎条 */}
      <div className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-surface p-4">
        <span
          className="flex size-12 items-center justify-center rounded-full text-lg font-bold text-white"
          style={{ background: coverGradient(user.name) }}
        >
          {user.name.slice(0, 1)}
        </span>
        <div className="min-w-0">
          <p className="text-lg font-bold text-fg">
            {t("welcome", { name: user.name })}
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <Badge variant={role === "demand" ? "magenta" : "accent"}>
              {role === "demand" ? t("roleBuyer") : t("roleSeller")}
            </Badge>
            {country && <CountryChip country={country} />}
          </div>
        </div>
      </div>

      {/* 移动端 Tab */}
      <div className="mt-4 flex gap-1 overflow-x-auto no-scrollbar lg:hidden">
        {modules.map((m) => (
          <NavButton
            key={m.key}
            module={m}
            active={active === m.key}
            label={t(`nav.${m.key}`)}
            onClick={() => setActive(m.key)}
            compact
          />
        ))}
      </div>

      <div className="mt-4 flex gap-6">
        {/* 桌面侧栏 */}
        <aside className="hidden w-52 shrink-0 lg:block">
          <nav className="space-y-1">
            {modules.map((m) => (
              <NavButton
                key={m.key}
                module={m}
                active={active === m.key}
                label={t(`nav.${m.key}`)}
                onClick={() => setActive(m.key)}
              />
            ))}
          </nav>
        </aside>

        {/* 主区 */}
        <div className="min-w-0 flex-1">
          <h2 className="mb-4 text-lg font-bold">{t(`nav.${current.key}`)}</h2>
          {current.render()}
        </div>
      </div>
    </Container>
  );
}

function buildModules(role: Role, data: WsData, reload: () => void, user: DemoUser): Module[] {
  const settings = (): Module => ({
    key: "settings",
    icon: Settings,
    render: () => <SettingsPanel name={user.name} />,
  });
  if (role === "demand") {
    return [
      {
        key: "overview",
        icon: LayoutDashboard,
        render: () => <WorkspaceOverview role={role} orders={data.orders} inquiries={data.inquiries} />,
      },
      {
        key: "inquiries",
        icon: MessageSquare,
        render: () => <WsInquiryList inquiries={data.inquiries} onChanged={reload} />,
      },
      { key: "orders", icon: ShoppingCart, render: () => <WsOrderList orders={data.orders} /> },
      { key: "favorites", icon: Bookmark, render: () => <WsFavorites /> },
      { key: "suppliers", icon: Store, render: () => <WsFollows /> },
      { key: "demands", icon: Sparkles, render: () => <WsDemands /> },
      { key: "events", icon: CalendarDays, render: () => <WsMyEvents /> },
      settings(),
    ];
  }
  return [
    {
      key: "overview",
      icon: LayoutDashboard,
      render: () => <WorkspaceOverview role={role} orders={data.orders} inquiries={data.inquiries} />,
    },
    { key: "videos", icon: PlaySquare, render: () => <WsMyVideos /> },
    { key: "products", icon: Package, render: () => <WsMyProducts /> },
    {
      key: "received",
      icon: Inbox,
      render: () => <WsReceivedInquiries inquiries={data.inquiries} onChanged={reload} />,
    },
    { key: "orders", icon: ShoppingCart, render: () => <WsOrderList orders={data.orders} /> },
    { key: "shop", icon: BarChart3, render: () => <ShopData /> },
    { key: "events", icon: CalendarDays, render: () => <WsMyEvents /> },
    settings(),
  ];
}

function NavButton({
  module,
  active,
  label,
  onClick,
  compact = false,
}: {
  module: Module;
  active: boolean;
  label: string;
  onClick: () => void;
  compact?: boolean;
}) {
  const Icon = module.icon;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active}
      className={cn(
        "flex shrink-0 items-center gap-2.5 rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
        compact ? "whitespace-nowrap" : "w-full",
        active
          ? "bg-cta/15 text-fg"
          : "text-fg-muted hover:bg-elevated hover:text-fg",
      )}
    >
      <Icon className={cn("size-4", active && "text-magenta-bright")} />
      {label}
    </button>
  );
}

function WorkspaceSkeleton() {
  return (
    <Container className="py-8">
      <div className="h-20 animate-pulse rounded-lg border border-border bg-surface" />
      <div className="mt-4 flex gap-6">
        <div className="hidden w-52 shrink-0 space-y-2 lg:block">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-10 animate-pulse rounded-md bg-elevated" />
          ))}
        </div>
        <div className="flex-1 space-y-3">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-24 animate-pulse rounded-lg bg-surface" />
            ))}
          </div>
          <div className="h-48 animate-pulse rounded-lg bg-surface" />
        </div>
      </div>
    </Container>
  );
}
