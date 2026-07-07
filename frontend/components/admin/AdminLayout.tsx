"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  Store,
  PlaySquare,
  CalendarDays,
  Newspaper,
  Users,
  ShoppingCart,
  MessageSquare,
  LogOut,
  ExternalLink,
  type LucideIcon,
} from "lucide-react";
import { useAppStore } from "@/lib/store";
import { clearToken } from "@/lib/api";
import { cn } from "@/lib/utils";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

const NAV: NavItem[] = [
  { href: "/admin", label: "数据看板", icon: LayoutDashboard },
  { href: "/admin/products", label: "商品", icon: Package },
  { href: "/admin/suppliers", label: "供应商", icon: Store },
  { href: "/admin/videos", label: "视频", icon: PlaySquare },
  { href: "/admin/events", label: "展会", icon: CalendarDays },
  { href: "/admin/articles", label: "资讯", icon: Newspaper },
  { href: "/admin/users", label: "用户", icon: Users },
  { href: "/admin/orders", label: "订单", icon: ShoppingCart },
  { href: "/admin/inquiries", label: "询盘", icon: MessageSquare },
];

/** 独立后台外壳：左侧栏导航 + 顶栏。深色锁定（force-dark），与前台不同。 */
export function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const currentUser = useAppStore((s) => s.currentUser);
  const logout = useAppStore((s) => s.logout);

  const title = NAV.find((n) => n.href === pathname)?.label ?? "管理后台";

  const onLogout = () => {
    clearToken();
    logout();
    router.replace("/admin/login");
  };

  return (
    <div className="force-dark flex min-h-screen bg-base text-fg">
      {/* 侧栏 */}
      <aside className="sticky top-0 hidden h-screen w-56 shrink-0 flex-col border-r border-border bg-surface md:flex">
        <div className="flex items-center gap-2.5 px-4 py-4">
          <Image
            src="/logo/badge.png"
            alt=""
            width={32}
            height={32}
            className="h-8 w-8 rounded-full object-contain"
          />
          <span className="text-sm font-bold">欧亚数贸 · 后台</span>
        </div>
        <nav className="flex-1 space-y-0.5 overflow-y-auto px-2 py-2">
          {NAV.map((n) => {
            const active = pathname === n.href;
            const Icon = n.icon;
            return (
              <Link
                key={n.href}
                href={n.href}
                className={cn(
                  "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  active ? "bg-cta/20 text-white" : "text-fg-muted hover:bg-elevated hover:text-fg",
                )}
              >
                <Icon className={cn("size-4", active && "text-magenta-bright")} />
                {n.label}
              </Link>
            );
          })}
        </nav>
        <Link
          href="/"
          className="flex items-center gap-2 border-t border-border px-4 py-3 text-xs text-fg-muted hover:text-fg"
        >
          <ExternalLink className="size-3.5" />
          回到前台
        </Link>
      </aside>

      {/* 主区 */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* 顶栏 */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-border bg-surface/90 px-4 backdrop-blur-md">
          <div className="flex items-center gap-2">
            {/* 移动端简易导航：下拉到各页 */}
            <select
              value={pathname}
              onChange={(e) => router.push(e.target.value)}
              className="rounded-md border border-border bg-base px-2 py-1.5 text-sm md:hidden"
              aria-label="管理导航"
            >
              {NAV.map((n) => (
                <option key={n.href} value={n.href}>
                  {n.label}
                </option>
              ))}
            </select>
            <h1 className="text-base font-bold">{title}</h1>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <span className="hidden text-fg-muted sm:inline">{currentUser?.name}</span>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 rounded-pill border border-border px-3 py-1.5 text-fg-muted hover:text-fg"
            >
              <LogOut className="size-4" />
              退出
            </button>
          </div>
        </header>

        <main className="min-w-0 flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
