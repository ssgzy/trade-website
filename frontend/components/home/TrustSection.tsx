"use client";

import { useTranslations } from "next-intl";
import {
  ScanEye,
  Workflow,
  Sparkles,
  Globe2,
  BadgeCheck,
  Play,
  type LucideIcon,
} from "lucide-react";
import { Container } from "@/components/common/Container";
import { Reveal } from "@/components/common/Reveal";
import { coverGradient } from "@/lib/gradients";

interface Value {
  key: "factory" | "online" | "ai" | "local";
  Icon: LucideIcon;
}
const VALUES: Value[] = [
  { key: "factory", Icon: ScanEye },
  { key: "online", Icon: Workflow },
  { key: "ai", Icon: Sparkles },
  { key: "local", Icon: Globe2 },
];

/** 平台优势 / 信任：左价值点 + 右信任元素（验厂缩略 + 认证徽章 + 合作 logo 占位）。 */
export function TrustSection() {
  const t = useTranslations("home.trust");

  return (
    <section className="py-20 sm:py-28">
      <Container>
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          {/* 左 · 价值点 */}
          <div>
            <Reveal>
              <h2 className="text-3xl font-bold sm:text-4xl">{t("title")}</h2>
              <p className="mt-4 text-lg text-fg-muted">{t("subtitle")}</p>
            </Reveal>
            <div className="mt-10 space-y-7">
              {VALUES.map((v, i) => (
                <Reveal key={v.key} delay={i * 0.07} className="flex gap-4">
                  <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-md bg-subtle text-accent">
                    <v.Icon className="size-5" />
                  </span>
                  <div>
                    <h3 className="font-semibold">{t(`${v.key}.title`)}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-fg-muted">
                      {t(`${v.key}.desc`)}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>

          {/* 右 · 信任元素 */}
          <Reveal delay={0.1}>
            {/* 验厂视频缩略（占位渐变 + 播放 + 认证徽章） */}
            <div
              className="relative aspect-video overflow-hidden rounded-lg border border-border"
              style={{ background: coverGradient("trust-factory") }}
            >
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <span className="absolute inset-0 flex items-center justify-center">
                <span className="flex size-14 items-center justify-center rounded-full bg-white/15 backdrop-blur-sm">
                  <Play className="size-6 translate-x-0.5 fill-white text-white" />
                </span>
              </span>
              <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-pill bg-black/40 px-2 py-0.5 text-[11px] text-white">
                {t("videoTag")}
              </span>
              <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-pill bg-accent/20 px-2 py-0.5 text-[11px] font-medium text-accent">
                <BadgeCheck className="size-3.5" />
                {t("certified")}
              </span>
            </div>

            {/* 合作伙伴 logo 墙（灰度占位方块） */}
            <p className="mt-6 text-xs uppercase tracking-wide text-fg-faint">
              {t("partners")}
            </p>
            <div className="mt-3 grid grid-cols-4 gap-3">
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className="flex h-10 items-center justify-center rounded-md border border-border bg-subtle"
                  aria-hidden
                >
                  <div className="h-3 w-12 rounded bg-fg-faint/30" />
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
