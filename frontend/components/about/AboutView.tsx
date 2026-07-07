"use client";

import Link from "next/link";
import Image from "next/image";
import { useTranslations } from "next-intl";
import {
  Sparkles,
  Cpu,
  Globe2,
  BadgeCheck,
  Mail,
  MapPin,
  ArrowRight,
} from "lucide-react";
import { Container } from "@/components/common/Container";
import { Reveal } from "@/components/common/Reveal";
import { Button } from "@/components/ui/button";
import { HeroGlobeFallback } from "@/components/home/HeroGlobeFallback";
import { coverGradient } from "@/lib/gradients";

const HISTORY = [
  { year: "2023", key: "i1" },
  { year: "2024", key: "i2" },
  { year: "2025", key: "i3" },
  { year: "2026", key: "i4" },
] as const;

const MISSIONS = [
  { icon: Sparkles, t: "mission.m1Title", d: "mission.m1Desc" },
  { icon: Cpu, t: "mission.m2Title", d: "mission.m2Desc" },
  { icon: Globe2, t: "mission.m3Title", d: "mission.m3Desc" },
] as const;

export function AboutView() {
  const t = useTranslations("about");

  return (
    <div>
      {/* 1. Hero/简介（深色沉浸，点云球背景） */}
      <section className="force-dark relative overflow-hidden bg-base text-fg">
        <div className="absolute inset-0 opacity-50">
          <HeroGlobeFallback />
        </div>
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(80% 60% at 50% 40%, rgba(85,199,181,0.20), transparent 65%)",
          }}
          aria-hidden
        />
        <Container className="relative py-20 text-center sm:py-28">
          <Image
            src="/logo/badge.png"
            alt=""
            width={64}
            height={64}
            className="mx-auto h-14 w-14 rounded-full object-contain"
          />
          <h1 className="mt-5 text-balance text-3xl font-bold sm:text-4xl">
            {t("hero.name")}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-fg-muted">{t("hero.tag")}</p>
          <Button asChild size="md" className="mt-8">
            <Link href="/join">
              {t("hero.cta")}
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </Container>
      </section>

      <Container className="space-y-20 py-16 sm:py-20">
        {/* 2. 使命愿景 */}
        <Reveal as="section">
          <h2 className="text-center text-2xl font-bold sm:text-3xl">
            {t("mission.title")}
          </h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {MISSIONS.map((m, i) => (
              <Reveal
                key={m.t}
                delay={i * 0.08}
                className="rounded-lg border border-border bg-surface p-6 text-center"
              >
                <span className="mx-auto flex size-12 items-center justify-center rounded-md bg-elevated text-accent">
                  <m.icon className="size-6" />
                </span>
                <h3 className="mt-4 font-semibold">{t(m.t)}</h3>
                <p className="mt-2 text-sm leading-relaxed text-fg-muted">
                  {t(m.d)}
                </p>
              </Reveal>
            ))}
          </div>
        </Reveal>

        {/* 3. 发展历程 */}
        <Reveal as="section">
          <h2 className="text-2xl font-bold sm:text-3xl">{t("history.title")}</h2>
          <ol className="mt-8 space-y-0">
            {HISTORY.map((h, i) => (
              <li key={h.year} className="relative flex gap-5 pb-8 last:pb-0">
                {i < HISTORY.length - 1 && (
                  <span className="absolute left-[7px] top-4 h-full w-px bg-border" />
                )}
                <span className="relative z-10 mt-1 size-3.5 shrink-0 rounded-full border-2 border-accent bg-accent/20" />
                <div>
                  <p className="text-sm font-bold text-accent">{h.year}</p>
                  <p className="mt-1 text-fg-muted">{t(`history.${h.key}`)}</p>
                </div>
              </li>
            ))}
          </ol>
        </Reveal>

        {/* 4. 核心团队 */}
        <Reveal as="section">
          <h2 className="text-2xl font-bold sm:text-3xl">{t("team.title")}</h2>
          <p className="mt-2 text-sm text-fg-faint">{t("team.subtitle")}</p>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="rounded-lg border border-border bg-surface p-4 text-center"
              >
                <span
                  className="mx-auto block size-16 rounded-full"
                  style={{ background: coverGradient("team" + i) }}
                  aria-hidden
                />
                <p className="mt-3 text-sm font-medium text-fg">—</p>
                <p className="text-xs text-fg-faint">{t("team.role")}</p>
              </div>
            ))}
          </div>
        </Reveal>

        {/* 5. 资质与认证 */}
        <Reveal as="section">
          <h2 className="text-2xl font-bold sm:text-3xl">
            {t("qualification.title")}
          </h2>
          <p className="mt-2 text-sm text-fg-faint">
            {t("qualification.subtitle")}
          </p>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="flex aspect-[4/3] flex-col items-center justify-center rounded-lg border border-accent/30 bg-accent/5"
              >
                <BadgeCheck className="size-8 text-accent" />
                <span className="mt-2 text-xs text-fg-faint">【占位】</span>
              </div>
            ))}
          </div>
        </Reveal>

        {/* 6. 全球布局 */}
        <Reveal
          as="section"
          className="grid items-center gap-8 lg:grid-cols-2"
        >
          <div>
            <h2 className="text-2xl font-bold sm:text-3xl">{t("global.title")}</h2>
            <p className="mt-3 text-fg-muted">{t("global.desc")}</p>
          </div>
          <div className="force-dark relative h-72 overflow-hidden rounded-lg border border-border bg-base">
            <HeroGlobeFallback />
          </div>
        </Reveal>

        {/* 7. 合作伙伴 */}
        <Reveal as="section">
          <h2 className="text-2xl font-bold sm:text-3xl">
            {t("partners.title")}
          </h2>
          <p className="mt-2 text-sm text-fg-faint">{t("partners.subtitle")}</p>
          <div className="mt-6 grid grid-cols-3 gap-4 sm:grid-cols-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="flex h-14 items-center justify-center rounded-md border border-border bg-elevated/60"
                aria-hidden
              >
                <div className="h-4 w-16 rounded bg-fg-faint/30" />
              </div>
            ))}
          </div>
        </Reveal>

        {/* 8. 联系我们 */}
        <Reveal
          as="section"
          className="rounded-lg border border-border bg-surface p-6 sm:p-8"
        >
          <h2 className="text-2xl font-bold sm:text-3xl">{t("contact.title")}</h2>
          <p className="mt-2 text-fg-muted">{t("contact.desc")}</p>
          <div className="mt-4 space-y-2 text-sm text-fg-muted">
            <p className="flex items-center gap-2">
              <MapPin className="size-4 text-fg-faint" />
              {t("contact.address")}
            </p>
            <p className="flex items-center gap-2">
              <Mail className="size-4 text-fg-faint" />
              {t("contact.email")}
            </p>
          </div>
          <Button asChild size="md" className="mt-6">
            <Link href="/join">
              {t("contact.cta")}
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </Reveal>
      </Container>
    </div>
  );
}
