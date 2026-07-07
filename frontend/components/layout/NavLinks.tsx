"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { NAV_ITEMS, isActivePath } from "./nav-items";
import { cn } from "@/lib/utils";

/** 桌面主导航：当前路由品红下划线高亮。 */
export function NavLinks() {
  const pathname = usePathname();
  const t = useTranslations("nav");
  return (
    // 始终一行：flex-nowrap + min-w-0 让导航在三段式中间弹性占位；
    // 间距随宽度收缩（lg 最紧 → xl/2xl 渐松，配合 <xl 短品牌名腾位），绝不换行。
    <nav className="hidden min-w-0 flex-nowrap items-center gap-0.5 lg:flex xl:gap-1">
      {NAV_ITEMS.map((item) => {
        const active = isActivePath(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "relative shrink-0 whitespace-nowrap rounded-md px-1 py-2 text-sm font-medium transition-colors xl:px-2.5 2xl:px-3",
              active ? "text-fg" : "text-fg-muted hover:text-fg",
            )}
          >
            {t(item.key)}
            {active && (
              <span className="absolute inset-x-1 -bottom-px h-0.5 rounded-pill bg-cta" />
            )}
          </Link>
        );
      })}
    </nav>
  );
}
