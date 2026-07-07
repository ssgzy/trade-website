"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";

const NAV_ITEMS = [
  { label: "供应市场", href: "/market" },
  { label: "智能匹配", href: "/match" },
  { label: "交易交付", href: "/trade" },
  { label: "数据大屏", href: "/dashboard" },
  { label: "公告资讯", href: "/news" },
];

export function NavBar() {
  return (
    <nav className="relative z-30 mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 sm:h-20 sm:px-6 lg:px-8">
      <Link
        href="/"
        aria-label="香港欧亚国际总商会 · 数贸平台"
        className="group flex min-w-0 items-center gap-2.5 text-fg"
      >
        <Image
          src="/logo/badge.png"
          alt=""
          width={36}
          height={36}
          priority
          className="size-8 shrink-0 rounded-full object-contain shadow-[0_8px_24px_rgba(17,19,21,0.08)] sm:size-9"
        />
        <span
          className="min-w-0 whitespace-nowrap text-sm font-semibold sm:text-base"
          style={{ color: "var(--text-primary)" }}
        >
          欧亚数贸
        </span>
      </Link>

      <div className="hidden items-center rounded-full border border-black/5 bg-white/[0.62] px-1.5 py-1 shadow-[0_12px_34px_rgba(17,19,21,0.06)] backdrop-blur-xl md:flex">
        {NAV_ITEMS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="rounded-full px-4 py-2 text-sm font-medium text-fg-muted transition-colors hover:bg-white/[0.85] hover:text-fg"
          >
            {item.label}
          </Link>
        ))}
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <Link
          href="/auth"
          className="hidden rounded-full border border-black/[0.12] bg-white/[0.55] px-4 py-2 text-sm font-medium text-fg transition-colors hover:bg-white sm:inline-flex"
        >
          登录/注册
        </Link>
        <Link
          href="/join"
          className="inline-flex items-center gap-1.5 rounded-full bg-[#121416] px-4 py-2 text-sm font-medium text-white shadow-[0_14px_30px_rgba(18,20,22,0.18)] transition-colors hover:bg-[#2b3033]"
        >
          免费入驻
          <ArrowRight className="size-3.5" />
        </Link>
      </div>
    </nav>
  );
}
