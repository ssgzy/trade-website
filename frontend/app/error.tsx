"use client";

import Link from "next/link";
import { AlertTriangle, RotateCcw, Home } from "lucide-react";

/**
 * 路由级错误降级（品牌化，不依赖 i18n 以保证 bulletproof）。
 * reset 重试当前段，或返回首页。
 */
export default function Error({ reset }: { reset: () => void }) {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 text-center">
      <span className="flex size-14 items-center justify-center rounded-full bg-accent/15 text-accent">
        <AlertTriangle className="size-7" />
      </span>
      <h1 className="mt-5 text-xl font-bold text-fg">出了点问题 / Something went wrong</h1>
      <p className="mt-2 text-sm text-fg-muted">
        页面遇到临时错误，请重试或返回首页。
      </p>
      <div className="mt-6 flex gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="inline-flex items-center gap-1.5 rounded-pill bg-cta px-4 py-2 text-sm font-medium text-white hover:bg-magenta"
        >
          <RotateCcw className="size-4" />
          重试
        </button>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-pill border border-border px-4 py-2 text-sm text-fg-muted hover:text-fg"
        >
          <Home className="size-4" />
          返回首页
        </Link>
      </div>
    </div>
  );
}
