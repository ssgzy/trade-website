"use client";

import * as React from "react";
import { CheckCircle2, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";

// ---- 轻量 toast：模块级订阅 store（无第三方依赖） ----
export interface ToastItem {
  id: number;
  message: string;
  variant: "success" | "info";
}

let counter = 0;
let toasts: ToastItem[] = [];
const listeners = new Set<() => void>();

function emit() {
  // 通知所有订阅者（替换数组引用，保证 useSyncExternalStore 触发）
  toasts = [...toasts];
  listeners.forEach((l) => l());
}

function dismiss(id: number) {
  toasts = toasts.filter((t) => t.id !== id);
  emit();
}

/** 弹出一条 toast（演示用，2.6s 自动消失，可手动关闭）。 */
export function toast(
  message: string,
  variant: "success" | "info" = "success",
) {
  const id = ++counter;
  toasts.push({ id, message, variant });
  emit();
  setTimeout(() => dismiss(id), 2600);
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}
const getSnapshot = () => toasts;
const getServerSnapshot = () => toasts;

/** 全局 Toaster：在需要的布局里挂一次。 */
export function Toaster() {
  const items = React.useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[100] flex flex-col items-center gap-2 px-4">
      {items.map((t) => (
        <div
          key={t.id}
          role="status"
          className={cn(
            "pointer-events-auto flex items-center gap-2 rounded-pill border border-border bg-elevated px-4 py-2.5 text-sm text-fg shadow-xl",
            "animate-in fade-in-0 slide-in-from-bottom-2",
          )}
        >
          {t.variant === "success" ? (
            <CheckCircle2 className="size-4 shrink-0 text-accent" />
          ) : (
            <Info className="size-4 shrink-0 text-magenta-bright" />
          )}
          <span>{t.message}</span>
          <button
            type="button"
            onClick={() => dismiss(t.id)}
            aria-label="close"
            className="-mr-1 ml-1 rounded-full p-1 text-fg-faint transition-colors hover:text-fg"
          >
            <X className="size-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
