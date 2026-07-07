"use client";

import { Moon, Sun } from "lucide-react";
import { useTranslations } from "next-intl";
import { useAppStore } from "@/lib/store";
import { cn } from "@/lib/utils";

/**
 * 主题切换（深/浅）。Header 控件顺序固定（见 spec §4），故放 Footer / 移动抽屉。
 * 切换写入 store，AppProviders 同步 <html> 的 light class。
 */
export function ThemeToggle({ className }: { className?: string }) {
  const t = useTranslations("common");
  const theme = useAppStore((s) => s.theme);
  const toggleTheme = useAppStore((s) => s.toggleTheme);

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={cn(
        "inline-flex items-center gap-1.5 text-fg-muted transition-colors hover:text-fg",
        className,
      )}
      aria-label={t("theme")}
    >
      {theme === "dark" ? (
        <Sun className="size-4" />
      ) : (
        <Moon className="size-4" />
      )}
      <span>{theme === "dark" ? t("themeLight") : t("themeDark")}</span>
    </button>
  );
}
