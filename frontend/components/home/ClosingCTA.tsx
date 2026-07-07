"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/common/Container";
import { Reveal } from "@/components/common/Reveal";
import { Button } from "@/components/ui/button";
import { HOME_CTA } from "./home-cta";
import { useAppStore } from "@/lib/store";

/** 收尾：亮色极光收尾面板，居中大标题 + 双 CTA（随 role，同 Hero）。 */
export function ClosingCTA() {
  const t = useTranslations("home");
  const role = useAppStore((s) => s.role);
  const cta = HOME_CTA[role];

  return (
    <section className="bg-base py-20 sm:py-28">
      <Container>
        <div className="relative overflow-hidden rounded-[28px] border border-border bg-surface px-6 py-16 text-center shadow-[0_1px_3px_rgba(0,0,0,0.04),0_16px_48px_rgba(0,0,0,0.05)] sm:px-12 sm:py-20">
          {/* 柔和品牌极光（≤0.12，纯装饰） */}
          <div className="aurora-warm" aria-hidden />
          <Reveal className="relative z-10 mx-auto max-w-2xl">
            <h2 className="text-balance text-3xl font-bold leading-tight sm:text-4xl">
              {t("closing.title")}
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-fg-muted">
              {t("closing.subtitle")}
            </p>
            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button asChild size="md" className="w-full sm:w-auto">
                <Link href={cta.primaryHref}>
                  {t(`hero.cta.${role}.primary`)}
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="md"
                className="w-full hover:border-accent hover:text-accent sm:w-auto"
              >
                <Link href={cta.secondaryHref}>
                  {t(`hero.cta.${role}.secondary`)}
                </Link>
              </Button>
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
