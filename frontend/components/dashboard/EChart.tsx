"use client";

import * as React from "react";
import { useReducedMotion } from "framer-motion";
import type { EChartsCoreOption } from "echarts/core";
import { echarts } from "./echarts";
import { ErrorBoundary } from "@/components/common/ErrorBoundary";

/**
 * 通用 ECharts 容器：init + ResizeObserver 自适应 + 卸载 dispose。
 * reduced-motion → animation:false（静态出图）。包 ErrorBoundary 防崩溃白屏。
 */
export function EChart(props: {
  option: EChartsCoreOption;
  className?: string;
  height?: number;
}) {
  return (
    <ErrorBoundary
      fallback={
        <div
          style={{ height: props.height ?? 200 }}
          className="flex items-center justify-center rounded-md border border-border bg-elevated/40 text-xs text-fg-faint"
        >
          —
        </div>
      }
    >
      <ChartCanvas {...props} />
    </ErrorBoundary>
  );
}

function ChartCanvas({
  option,
  className,
  height = 200,
}: {
  option: EChartsCoreOption;
  className?: string;
  height?: number;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const chartRef = React.useRef<echarts.ECharts | null>(null);
  const reduced = useReducedMotion();

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const chart = echarts.init(el, undefined, { renderer: "canvas" });
    chartRef.current = chart;
    const ro = new ResizeObserver(() => chart.resize());
    ro.observe(el);
    return () => {
      ro.disconnect();
      chart.dispose();
      chartRef.current = null;
    };
  }, []);

  React.useEffect(() => {
    chartRef.current?.setOption(
      { animation: !reduced, ...option },
      true,
    );
  }, [option, reduced]);

  // role=img + aria-label：图表为 canvas，给屏幕阅读器文字替代（卡片标题已提供具体含义）
  return (
    <div
      ref={ref}
      role="img"
      aria-label="数据图表"
      className={className}
      style={{ height }}
    />
  );
}
