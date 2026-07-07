"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { Container } from "./Container";
import { Button } from "@/components/ui/button";

/**
 * 统一占位页：居中 标题 + 「板块建设中」+ 返回首页。
 * 地基阶段所有路由都用它；后续逐页替换为真实内容。
 */
export function PageStub({ title, note }: { title: string; note?: string }) {
  const t = useTranslations("common");
  return (
    <Container className="flex min-h-[calc(100vh-64px-1px)] flex-col items-center justify-center py-24 text-center">
      <div className="mx-auto h-px w-16 divider-gold" />
      <h1 className="mt-6 text-3xl font-bold text-fg sm:text-4xl">{title}</h1>
      <p className="mt-3 text-fg-muted">{note ?? t("building")}</p>
      <Button asChild variant="outline" size="md" className="mt-8">
        <Link href="/">{t("backHome")}</Link>
      </Button>
    </Container>
  );
}
