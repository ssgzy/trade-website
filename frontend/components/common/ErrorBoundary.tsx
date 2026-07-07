"use client";

import * as React from "react";
import { AlertTriangle } from "lucide-react";

/**
 * 客户端错误边界：捕获渲染/生命周期/effect 抛出的错误，显友好降级卡而非整页白屏。
 * 用于地球(WebGL)/ECharts/Leaflet 等重组件。
 */
export class ErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback?: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; fallback?: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    // 演示：静默降级，不上报
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback ?? <DegradeCard />;
    }
    return this.props.children;
  }
}

/** 默认降级卡（无指定 fallback 时）。 */
export function DegradeCard() {
  return (
    <div className="flex h-full min-h-[120px] w-full flex-col items-center justify-center gap-2 rounded-lg border border-border bg-surface p-6 text-center text-fg-muted">
      <AlertTriangle className="size-6 text-accent" />
      <p className="text-sm">内容暂时无法显示</p>
    </div>
  );
}
