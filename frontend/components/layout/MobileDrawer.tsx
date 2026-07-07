"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Bell, LayoutDashboard, LogIn, LogOut } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetTitle,
  SheetClose,
} from "@/components/ui/sheet";
import { Logo } from "@/components/common/Logo";
import { RoleToggle } from "./RoleToggle";
import { LanguageSwitch } from "./LanguageSwitch";
import { CountrySelector } from "./CountrySelector";
import { ThemeToggle } from "./ThemeToggle";
import { NAV_ITEMS, isActivePath } from "./nav-items";
import { useAppStore } from "@/lib/store";
import { cn } from "@/lib/utils";

/** 移动端汉堡抽屉：主导航 + 角色 + 语言 + 国家 + 通知 + 登录态入口。 */
export function MobileDrawer() {
  const pathname = usePathname();
  const tNav = useTranslations("nav");
  const tCommon = useTranslations("common");
  const tAuth = useTranslations("auth");
  const tPages = useTranslations("pages");
  const [open, setOpen] = React.useState(false);

  // 登录态（mounted 门控避免水合不一致）
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);
  const currentUser = useAppStore((s) => s.currentUser);
  const logout = useAppStore((s) => s.logout);
  const loggedIn = mounted && !!currentUser;

  // 路由变化时关闭抽屉
  React.useEffect(() => setOpen(false), [pathname]);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        className="inline-flex h-9 w-9 items-center justify-center rounded-pill text-fg-muted transition-colors hover:bg-elevated hover:text-fg focus:outline-none lg:hidden"
        aria-label={tCommon("menu")}
      >
        <Menu className="size-5" />
      </SheetTrigger>
      <SheetContent side="right" className="gap-0">
        <SheetTitle className="sr-only">{tCommon("menu")}</SheetTitle>
        <div className="pb-4">
          <Logo />
        </div>

        <nav className="flex flex-col py-2">
          {NAV_ITEMS.map((item) => {
            const active = isActivePath(pathname, item.href);
            return (
              <SheetClose asChild key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "rounded-md px-3 py-3 text-base font-medium transition-colors",
                    active
                      ? "bg-elevated text-fg"
                      : "text-fg-muted hover:bg-elevated hover:text-fg",
                  )}
                >
                  {tNav(item.key)}
                </Link>
              </SheetClose>
            );
          })}
        </nav>

        <div className="my-3 h-px bg-border" />

        {/* 控件区 */}
        <div className="flex flex-col gap-4">
          <RoleToggle className="w-full justify-center" />

          <div className="flex items-center justify-between">
            <span className="text-sm text-fg-muted">
              {tCommon("language")}
            </span>
            <LanguageSwitch />
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm text-fg-muted">{tCommon("region")}</span>
            <CountrySelector />
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm text-fg-muted">{tCommon("theme")}</span>
            <ThemeToggle />
          </div>

          <SheetClose asChild>
            <Link
              href="/news"
              className="flex items-center gap-2 rounded-md px-3 py-3 text-sm text-fg-muted transition-colors hover:bg-elevated hover:text-fg"
            >
              <Bell className="size-4" />
              {tCommon("notifications")}
            </Link>
          </SheetClose>

          <div className="my-1 h-px bg-border" />

          {/* 登录态入口（移动端转化链路） */}
          {loggedIn ? (
            <>
              <SheetClose asChild>
                <Link
                  href="/workspace"
                  className="flex items-center gap-2 rounded-md px-3 py-3 text-sm text-fg-muted transition-colors hover:bg-elevated hover:text-fg"
                >
                  <LayoutDashboard className="size-4" />
                  {tPages("workspace")}
                </Link>
              </SheetClose>
              <button
                type="button"
                onClick={() => {
                  logout();
                  setOpen(false);
                }}
                className="flex w-full items-center gap-2 rounded-md px-3 py-3 text-sm text-fg-muted transition-colors hover:bg-elevated hover:text-fg"
              >
                <LogOut className="size-4" />
                {tAuth("logout")}
              </button>
            </>
          ) : (
            <SheetClose asChild>
              <Link
                href="/auth"
                className="flex items-center gap-2 rounded-md bg-cta px-3 py-3 text-sm font-medium text-white transition-colors hover:bg-magenta"
              >
                <LogIn className="size-4" />
                {tCommon("login")}
              </Link>
            </SheetClose>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
