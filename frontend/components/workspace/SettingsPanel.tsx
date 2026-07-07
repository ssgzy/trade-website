"use client";

import * as React from "react";
import { useTranslations, useLocale } from "next-intl";
import { ShieldCheck, Check } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { useAppStore } from "@/lib/store";
import { LOCALE_LABELS, LOCALES } from "@/lib/i18n";
import { countries, localizedName } from "@/lib/countries";
import type { Locale } from "@/lib/types";
import { cn } from "@/lib/utils";

/** 设置（演示）：资料/国家/语言/主题/通知偏好。无敏感字段。 */
export function SettingsPanel({ name }: { name: string }) {
  const t = useTranslations("workspace.settings");
  const locale = useLocale() as Locale;
  const setLocale = useAppStore((s) => s.setLocale);
  const theme = useAppStore((s) => s.theme);
  const toggleTheme = useAppStore((s) => s.toggleTheme);
  const userCountry = useAppStore((s) => s.userCountry);
  const setUserCountry = useAppStore((s) => s.setUserCountry);

  const [notify, setNotify] = React.useState({
    announce: true,
    trade: true,
    events: false,
  });

  return (
    <div className="max-w-xl space-y-6">
      {/* 资料 */}
      <Section title={t("profile")}>
        <Labeled label={t("name")}>
          <Input defaultValue={name} />
        </Labeled>
        <Labeled label={t("company")}>
          <Input placeholder="—" />
        </Labeled>
        <Labeled label={t("country")}>
          <select
            value={userCountry}
            onChange={(e) => setUserCountry(e.target.value)}
            className="flex h-10 w-full rounded-md border border-border bg-surface px-3 text-sm text-fg focus:outline-none"
          >
            <option value="">—</option>
            {countries.map((c) => (
              <option key={c.code} value={c.code}>
                {c.flag} {localizedName(c, locale)}
              </option>
            ))}
          </select>
        </Labeled>
      </Section>

      {/* 偏好 */}
      <Section title={t("language") + " / " + t("theme")}>
        <Labeled label={t("language")}>
          <select
            value={locale}
            onChange={(e) => setLocale(e.target.value as Locale)}
            className="flex h-10 w-full rounded-md border border-border bg-surface px-3 text-sm text-fg focus:outline-none"
          >
            {LOCALES.map((l) => (
              <option key={l} value={l}>
                {LOCALE_LABELS[l]}
              </option>
            ))}
          </select>
        </Labeled>
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-fg">{t("theme")}</span>
          <Button variant="outline" size="sm" onClick={toggleTheme}>
            {theme === "dark" ? "Dark" : "Light"}
          </Button>
        </div>
      </Section>

      {/* 通知偏好 */}
      <Section title={t("notifyPrefs")}>
        <Toggle
          label={t("notifyAnnounce")}
          checked={notify.announce}
          onClick={() => setNotify((n) => ({ ...n, announce: !n.announce }))}
        />
        <Toggle
          label={t("notifyTrade")}
          checked={notify.trade}
          onClick={() => setNotify((n) => ({ ...n, trade: !n.trade }))}
        />
        <Toggle
          label={t("notifyEvents")}
          checked={notify.events}
          onClick={() => setNotify((n) => ({ ...n, events: !n.events }))}
        />
      </Section>

      <p className="flex items-start gap-1.5 text-xs text-fg-faint">
        <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-accent" />
        {t("safeNote")}
      </p>

      <Button size="md" onClick={() => toast(t("saved"), "success")}>
        {t("save")}
      </Button>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border border-border bg-surface p-4">
      <h3 className="mb-3 text-sm font-semibold">{title}</h3>
      <div className="space-y-3">{children}</div>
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

function Toggle({
  label,
  checked,
  onClick,
}: {
  label: string;
  checked: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={checked}
      className="flex w-full items-center justify-between py-1 text-sm text-fg"
    >
      {label}
      <span
        className={cn(
          "flex h-5 w-9 items-center rounded-pill p-0.5 transition-colors",
          checked ? "bg-cta" : "bg-border",
        )}
      >
        <span
          className={cn(
            "flex size-4 items-center justify-center rounded-full bg-white transition-transform",
            checked && "translate-x-4",
          )}
        >
          {checked && <Check className="size-3 text-cta" />}
        </span>
      </span>
    </button>
  );
}
