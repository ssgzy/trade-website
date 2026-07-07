"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import {
  PlaySquare,
  Sparkles,
  Handshake,
  Truck,
  ArrowRight,
  type LucideIcon,
} from "lucide-react";
import { Container } from "@/components/common/Container";
import { Reveal } from "@/components/common/Reveal";

interface Cap {
  key: "video" | "match" | "trade" | "deliver";
  href: string;
  Icon: LucideIcon;
}

const CAPS: Cap[] = [
  { key: "video", href: "/discover", Icon: PlaySquare },
  { key: "match", href: "/match", Icon: Sparkles },
  { key: "trade", href: "/trade", Icon: Handshake },
  { key: "deliver", href: "/trade", Icon: Truck },
];

/** 核心能力四宫格（2×2，移动 1 列）。卡片 hover 微浮 + 边框转品红微光；图标金/品红点缀。 */
export function CoreCapabilities() {
  const t = useTranslations("home.cap");

  return (
    <section className="py-20 sm:py-28">
      <Container>
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold sm:text-4xl">{t("title")}</h2>
          <p className="mt-4 text-lg text-fg-muted">{t("subtitle")}</p>
        </Reveal>

        <div className="mt-14 grid gap-6 sm:grid-cols-2">
          {CAPS.map((cap, i) => (
            <Reveal key={cap.key} delay={i * 0.08}>
              <Link
                href={cap.href}
                className="card-elev group flex h-full flex-col p-7 transition-all duration-200 hover:-translate-y-1 hover:border-cta hover:shadow-glow"
              >
                <span className="inline-flex size-12 items-center justify-center rounded-md bg-subtle text-accent transition-colors group-hover:text-magenta-bright">
                  <cap.Icon className="size-6" />
                </span>
                <h3 className="mt-5 text-lg font-semibold">
                  {t(`${cap.key}.title`)}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-fg-muted">
                  {t(`${cap.key}.desc`)}
                </p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-link">
                  {t("more")}
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
