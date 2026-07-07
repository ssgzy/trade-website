"use client";

import * as React from "react";
import { Container } from "@/components/common/Container";
import { DashTopbar } from "./DashTopbar";
import { DashGlobe } from "./DashGlobe";
import { DashLeft } from "./DashLeft";
import { DashRight } from "./DashRight";

/**
 * 数据大屏：锁深色（force-dark）+ 深墨绿背景。
 * 三栏（xl）：左 3 卡 / 中央地球 / 右 3 卡；768–1279 地球在上+卡片两列；<768 单列堆叠。
 */
export function DashboardView() {
  const [selected, setSelected] = React.useState<string | null>(null);

  return (
    <div className="force-dark relative min-h-[calc(100dvh-3.5rem)] overflow-x-hidden bg-base text-fg sm:min-h-[calc(100dvh-4rem)]">
      {/* 背景：深墨绿径向光晕 + 极淡网格 */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(72% 56% at 50% 28%, rgba(85,199,181,0.16), transparent 62%), radial-gradient(46% 42% at 50% 58%, rgba(216,180,95,0.08), transparent 70%)",
        }}
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.12]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)",
          backgroundSize: "44px 44px",
        }}
        aria-hidden
      />

      <Container className="relative py-4">
        <DashTopbar />

        <div className="mt-4 grid gap-3 xl:grid-cols-[300px_minmax(0,1fr)_300px]">
          {/* 左栏 */}
          <div className="order-2 grid gap-3 sm:grid-cols-2 xl:order-1 xl:block xl:space-y-3">
            <DashLeft />
          </div>
          {/* 中央地球 */}
          <div className="order-1 xl:order-2">
            <DashGlobe selected={selected} onSelect={setSelected} />
          </div>
          {/* 右栏 */}
          <div className="order-3 grid gap-3 sm:grid-cols-2 xl:block xl:space-y-3">
            <DashRight />
          </div>
        </div>
      </Container>
    </div>
  );
}
