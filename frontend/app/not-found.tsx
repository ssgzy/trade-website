"use client";

import Link from "next/link";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Compass, Newspaper, CalendarDays } from "lucide-react";
import { Container } from "@/components/common/Container";
import { Button } from "@/components/ui/button";

/** 品牌化 404：徽章 + 返回首页 + 热门入口（市场/资讯/展会）。 */
export default function NotFound() {
  const t = useTranslations("common");
  const tNav = useTranslations("nav");

  const links = [
    { href: "/market", label: tNav("market"), icon: Compass },
    { href: "/news", label: tNav("news"), icon: Newspaper },
    { href: "/events", label: tNav("events"), icon: CalendarDays },
  ];

  return (
    <Container className="flex min-h-[calc(100vh-14rem)] flex-col items-center justify-center py-20 text-center">
      <Image
        src="/logo/badge.png"
        alt=""
        width={56}
        height={56}
        className="h-12 w-12 rounded-full object-contain opacity-80"
      />
      <p className="mt-6 text-5xl font-bold text-accent">404</p>
      <h1 className="mt-3 text-2xl font-bold text-fg">{t("notFoundTitle")}</h1>
      <p className="mt-2 max-w-md text-fg-muted">{t("notFoundDesc")}</p>

      <div className="mt-6 flex flex-wrap justify-center gap-2">
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className="inline-flex items-center gap-1.5 rounded-pill border border-border px-3.5 py-2 text-sm text-fg-muted transition-colors hover:border-cta hover:text-fg"
          >
            <l.icon className="size-4" />
            {l.label}
          </Link>
        ))}
      </div>

      <Button asChild size="md" className="mt-8">
        <Link href="/">{t("backHome")}</Link>
      </Button>
    </Container>
  );
}
