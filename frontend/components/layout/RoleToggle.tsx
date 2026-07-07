"use client";

import { useTranslations } from "next-intl";
import { useAppStore } from "@/lib/store";
import type { Role } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * 分段控件：我是买家 / 我是卖家，写入全局 role。
 * 登录态下角色由账号决定（真实登录）→ 锁定，仅展示当前角色、禁止切换；
 * 未登录（游客演示）保留自由切换。
 */
export function RoleToggle({ className }: { className?: string }) {
  const t = useTranslations("role");
  const role = useAppStore((s) => s.role);
  const setRole = useAppStore((s) => s.setRole);
  const currentUser = useAppStore((s) => s.currentUser);
  const locked = !!currentUser;

  const options: Role[] = ["demand", "supply"];

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-pill border border-border bg-surface p-0.5",
        className,
      )}
      role="radiogroup"
      aria-label={t("demand")}
    >
      {options.map((opt) => {
        const active = role === opt;
        // 登录后只渲染当前角色（隐藏另一项），避免误导可切换
        if (locked && !active) return null;
        return (
          <button
            key={opt}
            type="button"
            role="radio"
            aria-checked={active}
            disabled={locked}
            onClick={() => !locked && setRole(opt)}
            className={cn(
              "rounded-pill px-3 py-1.5 text-xs font-medium transition-colors",
              active ? "bg-cta text-white" : "text-fg-muted hover:text-fg",
              locked && "cursor-default",
            )}
          >
            {t(opt)}
          </button>
        );
      })}
    </div>
  );
}
