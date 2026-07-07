"use client";

import Link from "next/link";
import { ArrowRight, MessagesSquare } from "lucide-react";
import { NavBar } from "./NavBar";
import { HeroVideoGlobe } from "./HeroVideoGlobe";

export function HeroSection() {
  return (
    <section className="home-hero relative isolate overflow-hidden bg-base text-fg [min-height:90svh] sm:[min-height:92svh]">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 0%, rgba(255,255,255,0.95), transparent 34%), radial-gradient(circle at 50% 64%, rgba(202, 169, 104, 0.12), transparent 34%), linear-gradient(180deg, #fbfcfb 0%, #f4f6f5 100%)",
        }}
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.45]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(18,20,22,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(18,20,22,0.035) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
          maskImage:
            "radial-gradient(70% 46% at 50% 20%, transparent 0%, #000 42%, transparent 82%)",
          WebkitMaskImage:
            "radial-gradient(70% 46% at 50% 20%, transparent 0%, #000 42%, transparent 82%)",
        }}
        aria-hidden
      />

      <NavBar />

      <div className="home-hero-copy relative z-20 mx-auto flex max-w-4xl flex-col items-center px-4 pt-7 text-center sm:px-6 sm:pt-8 lg:pt-10">
        <p className="mb-4 text-sm font-medium text-fg-muted">
          跨境数贸平台
        </p>
        <h1 className="mx-auto max-w-[760px] text-[2.85rem] font-semibold leading-[1.08] text-[#111315] sm:text-[4rem] lg:text-[4.6rem]">
          <span className="block">生意无边界</span>
          <span className="block">连接全球供需</span>
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-fg-muted sm:text-lg sm:leading-8">
          视频驱动的跨境数字贸易平台，展示、匹配、交易、交付全链路在线。
        </p>
        <div className="mt-9 flex w-full max-w-md flex-col items-stretch justify-center gap-3 sm:w-auto sm:max-w-none sm:flex-row sm:items-center">
          <Link
            href="/market"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#121416] px-6 text-sm font-medium text-white shadow-[0_16px_34px_rgba(18,20,22,0.18)] transition-colors hover:bg-[#2b3033]"
          >
            开始采购
            <ArrowRight className="size-4" />
          </Link>
          <Link
            href="/match"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-black/[0.13] bg-white/45 px-6 text-sm font-medium text-fg shadow-[0_12px_28px_rgba(18,20,22,0.06)] backdrop-blur-md transition-colors hover:bg-white/[0.85]"
          >
            发布采购需求
            <MessagesSquare className="size-4" />
          </Link>
        </div>
      </div>

      <div className="home-hero-globe pointer-events-none absolute inset-x-0 bottom-[-135px] z-10 flex justify-center sm:bottom-[-185px] lg:bottom-[-265px]">
        <div className="relative h-[430px] w-[760px] sm:h-[560px] sm:w-[1040px] lg:h-[760px] lg:w-[1320px]">
          <div
            className="absolute inset-x-[8%] top-[2%] h-[52%] rounded-full blur-3xl"
            style={{
              background:
                "radial-gradient(circle, rgba(255,255,255,0.96), rgba(220,224,222,0.42) 46%, transparent 74%)",
            }}
            aria-hidden
          />
          <HeroVideoGlobe />
        </div>
      </div>

      <div className="home-partner-bar absolute bottom-5 left-1/2 z-20 w-[min(92vw,780px)] -translate-x-1/2 rounded-[18px] border border-white/70 bg-white/[0.72] px-4 py-3 text-center text-xs font-medium text-fg-muted shadow-[0_22px_56px_rgba(34,39,38,0.14)] backdrop-blur-xl sm:bottom-8 sm:px-6 sm:text-sm">
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5">
          {[
            "香港",
            "俄罗斯",
            "欧亚市场",
            "贸易金融",
            "物流交付",
          ].map((label, index) => (
            <span key={label} className="inline-flex items-center gap-3">
              {index > 0 && (
                <span className="size-1 rounded-full bg-[#c9a968]" aria-hidden />
              )}
              {label}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
