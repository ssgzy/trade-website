"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { Share2, ArrowLeft } from "lucide-react";
import { Container } from "@/components/common/Container";
import { Button } from "@/components/ui/button";
import { NewsCatBadge } from "./NewsCatBadge";
import { NewsRow } from "./NewsRow";
import { ArticleBody } from "./ArticleBody";
import { toast } from "@/components/ui/toast";
import type { NewsItem } from "@/lib/types";

export function ArticleView({
  article,
  related,
}: {
  article: NewsItem;
  related: NewsItem[];
}) {
  const t = useTranslations("article");

  const share = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    toast(t("shareCopied"), "info");
  };

  return (
    <Container className="max-w-3xl py-8">
      <Link
        href="/news"
        className="inline-flex items-center gap-1 text-sm text-fg-muted transition-colors hover:text-fg"
      >
        <ArrowLeft className="size-4" />
        {t("back")}
      </Link>

      {/* 头部 */}
      <div className="mt-4 flex items-center gap-2">
        <NewsCatBadge cat={article.cat} />
        <span className="text-sm text-fg-faint">{article.date}</span>
      </div>
      <h1 className="mt-3 text-2xl font-bold leading-tight sm:text-3xl">
        {article.title}
      </h1>
      <div className="mt-3 flex items-center justify-between gap-3">
        <span className="text-xs text-fg-faint">{t("source")}</span>
        <Button variant="outline" size="sm" onClick={share}>
          <Share2 className="size-4" />
          {t("share")}
        </Button>
      </div>

      <div className="my-6 h-px divider-gold" />

      {/* 正文 */}
      <article>
        <p className="mb-4 text-base font-medium text-fg">{article.summary}</p>
        <ArticleBody blocks={article.body} />
      </article>

      {/* 相关 */}
      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-lg font-bold">{t("related")}</h2>
          <div className="space-y-3">
            {related.map((a) => (
              <NewsRow key={a.id} article={a} />
            ))}
          </div>
        </section>
      )}
    </Container>
  );
}
