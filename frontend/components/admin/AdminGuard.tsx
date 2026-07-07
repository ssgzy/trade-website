"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { useAppStore } from "@/lib/store";

/**
 * 管理端守卫：仅 currentUser.admin 可进；否则跳 /admin/login。
 * 水合门控避免首帧误判（currentUser 由 persist 恢复 + AppProviders 启动 /me 校验）。
 */
export function AdminGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const currentUser = useAppStore((s) => s.currentUser);
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  const isAdmin = !!currentUser?.admin;

  React.useEffect(() => {
    if (mounted && !isAdmin) router.replace("/admin/login");
  }, [mounted, isAdmin, router]);

  if (!mounted) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-base text-fg-muted">
        加载中…
      </div>
    );
  }
  if (!isAdmin) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-base text-center text-fg-muted">
        <ShieldAlert className="size-8 text-accent" />
        <p>仅管理员可访问，正在跳转登录…</p>
      </div>
    );
  }
  return <>{children}</>;
}
