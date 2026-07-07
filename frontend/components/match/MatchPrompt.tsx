"use client";

import { useTranslations } from "next-intl";
import { Sparkles, ArrowRight } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

const EXAMPLE_KEYS = ["e1", "e2", "e3", "e4"] as const;

/** 顶部大输入区：例句占位 + 示例 chip 填入 + 品红开始匹配。 */
export function MatchPrompt({
  value,
  onChange,
  onSubmit,
}: {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
}) {
  const t = useTranslations("match");

  return (
    <div className="mx-auto max-w-2xl text-center">
      <div className="inline-flex items-center gap-1.5 rounded-pill bg-cta/15 px-3 py-1 text-xs font-medium text-magenta-bright">
        <Sparkles className="size-3.5" />
        {t("title")}
      </div>
      <h1 className="mt-4 text-3xl font-bold sm:text-4xl">{t("subtitle")}</h1>

      <div className="mt-8 rounded-lg border border-border bg-surface p-3 text-left">
        <Textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={t("placeholder")}
          rows={3}
          className="border-0 bg-transparent text-base focus-visible:ring-0"
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) onSubmit();
          }}
        />
        <div className="flex justify-end">
          <Button size="md" onClick={onSubmit} disabled={!value.trim()}>
            {t("start")}
            <ArrowRight className="size-4" />
          </Button>
        </div>
      </div>

      {/* 示例需求 chip */}
      <div className="mt-5">
        <p className="mb-2 text-xs text-fg-faint">{t("examplesTitle")}</p>
        <div className="flex flex-wrap justify-center gap-2">
          {EXAMPLE_KEYS.map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => onChange(t(`examples.${k}`))}
              className="rounded-pill border border-border px-3 py-1.5 text-xs text-fg-muted transition-colors hover:border-cta hover:text-fg"
            >
              {t(`examples.${k}`)}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
