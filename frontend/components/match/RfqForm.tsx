"use client";

import * as React from "react";
import { useTranslations, useLocale } from "next-intl";
import { ChevronDown, ShieldCheck } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { INDUSTRIES } from "@/lib/catalog";
import { countries, localizedName } from "@/lib/countries";
import type { Locale } from "@/lib/types";
import { cn } from "@/lib/utils";

/** RFQ 备选入口：折叠的结构化采购需求表单（演示，无敏感字段）。 */
export function RfqForm() {
  const t = useTranslations("match");
  const locale = useLocale() as Locale;
  const [open, setOpen] = React.useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    toast(t("rfq.success"), "success");
    setOpen(false);
  };

  return (
    <div className="mx-auto mt-10 max-w-2xl">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between rounded-lg border border-border bg-surface px-4 py-3 text-sm font-medium text-fg"
        aria-expanded={open}
      >
        {t("rfqToggle")}
        <ChevronDown
          className={cn("size-4 transition-transform", open && "rotate-180")}
        />
      </button>

      {open && (
        <form
          onSubmit={submit}
          className="mt-3 space-y-4 rounded-lg border border-border p-4"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Labeled label={t("rfq.industry")}>
              <Select name="industry">
                {INDUSTRIES.map((i) => (
                  <option key={i} value={i}>
                    {i}
                  </option>
                ))}
              </Select>
            </Labeled>
            <Labeled label={t("rfq.country")}>
              <Select name="country">
                {countries.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.flag} {localizedName(c, locale)}
                  </option>
                ))}
              </Select>
            </Labeled>
            <Labeled label={t("rfq.qty")}>
              <Input name="qty" placeholder="5000" />
            </Labeled>
            <Labeled label={t("rfq.targetPrice")}>
              <Input name="price" placeholder="$2.5 / pc" />
            </Labeled>
            <Labeled label={t("rfq.deadline")}>
              <Input name="deadline" type="date" />
            </Labeled>
          </div>
          <Labeled label={t("rfq.specs")}>
            <Textarea name="specs" rows={3} />
          </Labeled>

          <p className="flex items-start gap-1.5 text-xs text-fg-faint">
            <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-accent" />
            {t("rfq.safeNote")}
          </p>
          <Button type="submit" size="md">
            {t("rfq.submit")}
          </Button>
        </form>
      )}
    </div>
  );
}

function Labeled({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium text-fg">{label}</span>
      {children}
    </label>
  );
}

function Select({
  name,
  children,
}: {
  name: string;
  children: React.ReactNode;
}) {
  return (
    <select
      name={name}
      className="flex h-10 w-full rounded-md border border-border bg-surface px-3 text-sm text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta-bright/60"
    >
      {children}
    </select>
  );
}
