"use client";

import { useTranslations, useLocale } from "next-intl";
import { Send, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/components/ui/toast";
import { demands } from "@/lib/data";
import { findCountry, localizedName } from "@/lib/countries";
import type { Locale } from "@/lib/types";

/** 卖家态：「需求找货」——展示匹配你的买家采购需求，可响应。 */
export function SupplyDemands() {
  const t = useTranslations("match");
  const locale = useLocale() as Locale;

  return (
    <div className="mx-auto max-w-2xl">
      <div className="text-center">
        <div className="inline-flex items-center gap-1.5 rounded-pill bg-cta/15 px-3 py-1 text-xs font-medium text-magenta-bright">
          <Sparkles className="size-3.5" />
          {t("title")}
        </div>
        <h1 className="mt-4 text-2xl font-bold sm:text-3xl">
          {t("supply.title")}
        </h1>
        <p className="mt-2 text-fg-muted">{t("supply.subtitle")}</p>
      </div>

      <div className="mt-8 space-y-3">
        {demands.map((d) => {
          const country = findCountry(d.country);
          return (
            <div
              key={d.id}
              className="rounded-lg border border-border bg-surface p-4"
            >
              <div className="flex flex-wrap items-center gap-2">
                {country && (
                  <span className="inline-flex items-center gap-1 rounded-pill bg-elevated px-2.5 py-1 text-xs text-fg-muted">
                    {country.flag} {localizedName(country, locale)}
                  </span>
                )}
                <Badge variant="outline">{d.industry}</Badge>
                <Badge variant="accent">{d.qty}</Badge>
              </div>
              <p className="mt-3 text-sm text-fg">{d.note}</p>
              <div className="mt-3 flex items-center justify-between">
                <span className="text-sm text-fg-muted">
                  {t("supply.budget")}:{" "}
                  <span className="font-semibold text-accent">{d.budget}</span>
                </span>
                <Button
                  size="sm"
                  onClick={() => toast(t("supply.success"), "success")}
                >
                  <Send className="size-4" />
                  {t("supply.respond")}
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
