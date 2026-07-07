"use client";

import * as React from "react";
import Link from "next/link";
import {
  Bell,
  Megaphone,
  Scale,
  MessageSquare,
  CalendarDays,
  ShieldCheck,
  Sparkles,
  CheckCheck,
  type LucideIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
} from "@/components/ui/dropdown-menu";
import { useAppStore } from "@/lib/store";
import {
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "@/lib/api";
import type { Notification, NotificationCategory } from "@/lib/types";
import { cn } from "@/lib/utils";

const CAT_ICON: Record<NotificationCategory, LucideIcon> = {
  公告: Megaphone,
  政策: Scale,
  交易: MessageSquare,
  展会: CalendarDays,
  审核: ShieldCheck,
  活动: Sparkles,
};

/**
 * 通知中心：未读角标 + 下拉面板。数据接后端（GET /api/notifications，需登录）。
 * 未登录不拉取、不显角标。点击条目→标记已读(POST /{id}/read)；「全部已读」→ /read-all。
 */
export function NotificationBell() {
  const t = useTranslations("notif");
  const tCat = useTranslations("notifCat");
  const currentUser = useAppStore((s) => s.currentUser);

  const [items, setItems] = React.useState<Notification[]>([]);

  // 登录态变化 → 拉取/清空（未登录不请求，避免 401 跳转）
  React.useEffect(() => {
    let alive = true;
    if (!currentUser) {
      setItems([]);
      return;
    }
    listNotifications()
      .then((list) => {
        if (alive) setItems([...list].sort((a, b) => b.time.localeCompare(a.time)));
      })
      .catch(() => {
        if (alive) setItems([]);
      });
    return () => {
      alive = false;
    };
  }, [currentUser]);

  const unreadCount = items.filter((n) => n.unread).length;

  const onRead = (id: string) => {
    // 乐观置已读 + 异步落库
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, unread: false } : n)));
    void markNotificationRead(id).catch(() => {});
  };

  const onReadAll = () => {
    if (!currentUser?.id) return;
    setItems((prev) => prev.map((n) => ({ ...n, unread: false })));
    void markAllNotificationsRead(currentUser.id).catch(() => {});
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="relative inline-flex h-9 w-9 items-center justify-center rounded-pill text-fg-muted transition-colors hover:bg-elevated hover:text-fg focus:outline-none"
        aria-label={t("title")}
      >
        <Bell className="size-5" />
        {unreadCount > 0 && (
          <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-pill bg-cta px-1 text-[10px] font-semibold leading-none text-white">
            {unreadCount}
          </span>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80 p-0">
        <div className="flex items-center justify-between px-3 py-2.5">
          <span className="text-sm font-semibold text-fg">{t("title")}</span>
          <button
            type="button"
            onClick={onReadAll}
            className="inline-flex items-center gap-1 text-xs text-link hover:text-magenta-bright disabled:opacity-40"
            disabled={unreadCount === 0}
          >
            <CheckCheck className="size-3.5" />
            {t("markAllRead")}
          </button>
        </div>
        <div className="h-px bg-border" />

        {!currentUser ? (
          <p className="px-3 py-8 text-center text-sm text-fg-muted">{t("loginHint")}</p>
        ) : items.length === 0 ? (
          <p className="px-3 py-8 text-center text-sm text-fg-muted">{t("empty")}</p>
        ) : (
          <ul className="max-h-80 overflow-y-auto py-1">
            {items.map((n) => {
              const Icon = CAT_ICON[n.cat];
              return (
                <li key={n.id}>
                  <Link
                    href={n.link ?? "/news"}
                    onClick={() => onRead(n.id)}
                    className="flex items-start gap-2.5 px-3 py-2.5 transition-colors hover:bg-surface"
                  >
                    <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-elevated text-fg-muted">
                      <Icon className="size-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="text-[11px] font-medium text-fg-faint">
                          {tCat(n.cat)}
                        </span>
                        <span className="text-xs text-fg-faint">{n.time}</span>
                      </span>
                      <span
                        className={cn(
                          "mt-0.5 block text-sm leading-snug",
                          n.unread ? "font-medium text-fg" : "text-fg-muted",
                        )}
                      >
                        {n.title}
                      </span>
                    </span>
                    {n.unread && (
                      <span className="mt-1.5 size-2 shrink-0 rounded-full bg-cta" />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        )}

        <div className="h-px bg-border" />
        <Link
          href="/news"
          className="block px-3 py-2.5 text-center text-sm font-medium text-link transition-colors hover:bg-surface"
        >
          {t("viewAll")}
        </Link>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
