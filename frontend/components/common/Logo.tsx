"use client";

import Link from "next/link";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

/**
 * 商会徽章 + 文字。
 * mark 文件：public/logo/badge.png（品红+金徽章）。
 * 反白/金版变体待补：缺文件时回退到现有 badge.png。
 */
export function Logo({ className }: { className?: string }) {
  const t = useTranslations("brand");
  return (
    <Link
      href="/"
      className={cn("flex items-center gap-2.5", className)}
      aria-label={t("full")}
    >
      <Image
        src="/logo/badge.png"
        alt=""
        width={40}
        height={40}
        priority
        className="h-9 w-9 rounded-full object-contain sm:h-10 sm:w-10"
      />
      {/* ≥1280 全名；<1280 短名（给桌面主导航腾出单行空间） */}
      <span className="hidden whitespace-nowrap text-sm font-bold leading-tight text-fg xl:inline">
        {t("full")}
      </span>
      <span className="whitespace-nowrap text-sm font-bold leading-tight text-fg xl:hidden">
        {t("short")}
      </span>
    </Link>
  );
}
