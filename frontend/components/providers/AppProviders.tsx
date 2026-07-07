"use client";

import * as React from "react";
import { NextIntlClientProvider } from "next-intl";
import { useAppStore } from "@/lib/store";
import { clearToken, getToken, me } from "@/lib/api";
import { messages } from "@/lib/i18n";
import { Toaster } from "@/components/ui/toast";
import type { Locale } from "@/lib/types";

const DEFAULT_LOCALE: Locale = "zh";

/** 标记 store(localStorage) 是否已在客户端水合，避免 SSR 文案不一致。 */
function useHasHydrated() {
  const [hydrated, setHydrated] = React.useState(false);
  React.useEffect(() => setHydrated(true), []);
  return hydrated;
}

/**
 * 客户端驱动的 i18n：locale 取自 zustand（localStorage 持久化），
 * 全量三语 message 客户端切换，无需 [locale] 路由。
 * 同时把 theme 同步到 <html> 的 dark class（亮色为默认，仅深色时加 .dark）。
 */
export function AppProviders({ children }: { children: React.ReactNode }) {
  const hydrated = useHasHydrated();
  const locale = useAppStore((s) => s.locale);
  const theme = useAppStore((s) => s.theme);
  const setCurrentUser = useAppStore((s) => s.setCurrentUser);
  const logout = useAppStore((s) => s.logout);

  // 水合前用默认 locale，保证首帧服务端/客户端一致
  const activeLocale = hydrated ? locale : DEFAULT_LOCALE;

  // 会话恢复（以 token 为准）：启动时若有 token 拉 /me 刷新 currentUser；
  // token 失效/过期 → 清 token+登录态；无 token 但残留 currentUser → 清理。
  const restored = React.useRef(false);
  React.useEffect(() => {
    if (!hydrated || restored.current) return;
    restored.current = true;
    const token = getToken();
    if (token) {
      me()
        .then((user) => setCurrentUser(user))
        .catch(() => {
          clearToken();
          logout();
        });
    } else if (useAppStore.getState().currentUser) {
      logout();
    }
  }, [hydrated, setCurrentUser, logout]);

  React.useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") root.classList.add("dark");
    else root.classList.remove("dark");
  }, [theme]);

  // <html lang> 随 locale 切换（a11y / 屏幕阅读器）
  React.useEffect(() => {
    document.documentElement.lang = activeLocale;
  }, [activeLocale]);

  return (
    <NextIntlClientProvider
      locale={activeLocale}
      messages={messages[activeLocale]}
      timeZone="Asia/Shanghai"
      now={new Date("2026-05-30T00:00:00Z")}
    >
      {children}
      <Toaster />
    </NextIntlClientProvider>
  );
}
