"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { LayoutDashboard, Settings, LogOut } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { useAppStore } from "@/lib/store";
import { BUYER_USER, SELLER_USER } from "@/lib/demo-data";
import { clearToken } from "@/lib/api";
import { coverGradient } from "@/lib/gradients";

/** Header 头像下拉（已登录）：工作台 / 设置 / 退出登录。连通工作台。 */
export function AvatarMenu() {
  const t = useTranslations();
  const role = useAppStore((s) => s.role);
  const currentUser = useAppStore((s) => s.currentUser);
  const logout = useAppStore((s) => s.logout);
  const user = currentUser ?? (role === "demand" ? BUYER_USER : SELLER_USER);

  // 退出：清 JWT + 清 currentUser
  const onLogout = () => {
    clearToken();
    logout();
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="flex size-9 items-center justify-center rounded-full text-sm font-bold text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-magenta-bright/60"
        style={{ background: coverGradient(user.name) }}
        aria-label={t("pages.workspace")}
      >
        {user.name.slice(0, 1)}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>{user.name}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/workspace">
            <LayoutDashboard className="size-4" />
            {t("pages.workspace")}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/workspace">
            <Settings className="size-4" />
            {t("workspace.nav.settings")}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={onLogout}>
          <LogOut className="size-4" />
          {t("auth.logout")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
