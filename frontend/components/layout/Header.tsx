"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { Container } from "@/components/common/Container";
import { Logo } from "@/components/common/Logo";
import { Button } from "@/components/ui/button";
import { NavLinks } from "./NavLinks";
import { CountrySelector } from "./CountrySelector";
import { LanguageSwitch } from "./LanguageSwitch";
import { NotificationBell } from "./NotificationBell";
import { RoleToggle } from "./RoleToggle";
import { AvatarMenu } from "./AvatarMenu";
import { MobileDrawer } from "./MobileDrawer";
import { useAppStore } from "@/lib/store";
import { cn } from "@/lib/utils";

/**
 * 全局 Header：sticky，三段式（品牌 / 主导航 / 控件）。
 * 滚动后加 backdrop-blur + 底边线。控件顺序固定（spec §4）。
 */
export function Header() {
  const t = useTranslations("common");
  const pathname = usePathname();
  const [scrolled, setScrolled] = React.useState(false);

  // 登录态：currentUser → 头像下拉；否则登录按钮。mounted 门控避免水合不一致。
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);
  const currentUser = useAppStore((s) => s.currentUser);
  const loggedIn = mounted && !!currentUser;

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // 首页首屏使用独立的 Hero 导航；管理端 /admin 用独立后台外壳。
  if (pathname === "/" || pathname?.startsWith("/admin")) return null;

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full border-b transition-all duration-200",
        scrolled
          ? "border-border bg-base/80 shadow-[0_1px_0_rgba(26,22,32,0.04),0_6px_20px_rgba(26,22,32,0.05)] backdrop-blur-md"
          : "border-transparent bg-base/70 backdrop-blur-sm",
      )}
    >
      <Container className="flex h-14 items-center justify-between gap-3 sm:h-16">
        {/* 左 · 品牌 */}
        <div className="flex min-w-0 items-center">
          <Logo />
        </div>

        {/* 中 · 主导航（桌面） */}
        <div className="flex min-w-0 flex-1 justify-center">
          <NavLinks />
        </div>

        {/* 右 · 控件（顺序固定） */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <div className="hidden md:block">
            <CountrySelector />
          </div>
          <div className="hidden sm:block">
            <LanguageSwitch />
          </div>
          <NotificationBell />
          <div className="hidden md:block">
            <RoleToggle />
          </div>
          {loggedIn ? (
            <AvatarMenu />
          ) : (
            <Button asChild size="sm" className="hidden sm:inline-flex">
              <Link href="/auth">{t("login")}</Link>
            </Button>
          )}
          <MobileDrawer />
        </div>
      </Container>
    </header>
  );
}
