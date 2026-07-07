"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTranslations, useLocale } from "next-intl";
import { Check, ArrowRight, ArrowLeft, ShieldCheck, PartyPopper } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { useAppStore } from "@/lib/store";
import { ApiError, register } from "@/lib/api";
import { countries, localizedName } from "@/lib/countries";
import { INDUSTRIES } from "@/lib/catalog";
import type { Locale, Role } from "@/lib/types";
import { cn } from "@/lib/utils";

const STEPS = ["step1", "step2", "step3", "step4"] as const;

/** 多步入驻表单。提交真注册（POST /api/auth/register）→ 自动登录。无敏感字段。 */
export function JoinWizard({ role }: { role: Role }) {
  const t = useTranslations("join.wizard");
  const ta = useTranslations("auth");
  const locale = useLocale() as Locale;
  const router = useRouter();
  const setCurrentUser = useAppStore((s) => s.setCurrentUser);

  const [step, setStep] = React.useState(0); // 0,1,2 表单；3 成功
  const [form, setForm] = React.useState({
    name: "",
    email: "",
    company: "",
    password: "",
    confirm: "",
    country: "",
    industry: INDUSTRIES[0],
    cats: [] as string[],
    hasVideo: false,
    scale: "",
  });
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  const set = (k: keyof typeof form, v: unknown) =>
    setForm((f) => ({ ...f, [k]: v }));

  const validateStep1 = (): boolean => {
    if (!form.name.trim()) return setError(t("nameRequired")), false;
    if (!/\S+@\S+\.\S+/.test(form.email))
      return setError(t("emailRequired")), false;
    if (!form.company.trim()) return setError(t("companyRequired")), false;
    if (form.password.length < 6) return setError(ta("passwordWeak")), false;
    if (form.password !== form.confirm) return setError(ta("passwordMismatch")), false;
    setError("");
    return true;
  };

  const next = () => {
    if (step === 0 && !validateStep1()) return;
    setError("");
    setStep((s) => Math.min(s + 1, 2));
  };

  // 真注册 → 自动登录（额外资料 industry/cats/hasVideo/scale 后端 register 无对应字段，暂不持久化）
  const submit = async () => {
    setBusy(true);
    try {
      const user = await register({
        email: form.email,
        password: form.password,
        name: form.name,
        role: role === "supply" ? "SELLER" : "BUYER",
        countryCode: form.country || undefined,
        companyName: form.company || undefined,
      });
      setCurrentUser(user);
      setStep(3);
      toast(t("successTitle"), "success");
    } catch (err) {
      setError(err instanceof ApiError && err.code === 400 ? err.message : ta("registerError"));
    } finally {
      setBusy(false);
    }
  };

  if (step === 3) {
    return (
      <div className="rounded-lg border border-border bg-surface p-8 text-center">
        <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-accent/15 text-accent">
          <PartyPopper className="size-8" />
        </span>
        <h3 className="mt-5 text-xl font-bold">{t("successTitle")}</h3>
        <p className="mx-auto mt-2 max-w-sm text-fg-muted">{t("successDesc")}</p>
        <Button
          size="md"
          className="mt-6"
          onClick={() => router.push("/workspace")}
        >
          {t("successCta")}
          <ArrowRight className="size-4" />
        </Button>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-border bg-surface p-5 sm:p-6">
      {/* 步骤条 */}
      <ol className="mb-6 flex items-center">
        {STEPS.slice(0, 3).map((s, i) => (
          <React.Fragment key={s}>
            {i > 0 && (
              <span
                className={cn(
                  "h-0.5 flex-1",
                  i <= step ? "bg-cta" : "bg-border",
                )}
              />
            )}
            <span className="flex flex-col items-center gap-1">
              <span
                className={cn(
                  "flex size-8 items-center justify-center rounded-full border-2 text-sm font-semibold",
                  i < step && "border-accent bg-accent/15 text-accent",
                  i === step && "border-cta bg-cta text-white",
                  i > step && "border-border text-fg-faint",
                )}
              >
                {i < step ? <Check className="size-4" /> : i + 1}
              </span>
            </span>
          </React.Fragment>
        ))}
      </ol>
      <p className="mb-4 text-center text-sm font-medium text-fg">
        {t(STEPS[step])}
      </p>

      {/* 表单内容 */}
      {step === 0 && (
        <div className="space-y-4">
          <Field label={t("name")} required>
            <Input value={form.name} onChange={(e) => set("name", e.target.value)} />
          </Field>
          <Field label={t("email")} required>
            <Input
              type="email"
              value={form.email}
              onChange={(e) => set("email", e.target.value)}
            />
          </Field>
          <Field label={t("company")} required>
            <Input
              value={form.company}
              onChange={(e) => set("company", e.target.value)}
            />
          </Field>
          <Field label={ta("password")} required>
            <Input
              type="password"
              value={form.password}
              onChange={(e) => set("password", e.target.value)}
            />
          </Field>
          <Field label={ta("confirm")} required>
            <Input
              type="password"
              value={form.confirm}
              onChange={(e) => set("confirm", e.target.value)}
            />
          </Field>
        </div>
      )}

      {step === 1 && (
        <div className="space-y-4">
          <Field label={t("country")}>
            <Select value={form.country} onChange={(v) => set("country", v)}>
              <option value="">—</option>
              {countries.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.flag} {localizedName(c, locale)}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={t("industry")}>
            <Select value={form.industry} onChange={(v) => set("industry", v)}>
              {INDUSTRIES.map((ind) => (
                <option key={ind} value={ind}>
                  {ind}
                </option>
              ))}
            </Select>
          </Field>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <Field label={role === "supply" ? t("sellerCats") : t("buyerCats")}>
            <div className="flex flex-wrap gap-1.5">
              {INDUSTRIES.map((ind) => {
                const on = form.cats.includes(ind);
                return (
                  <button
                    key={ind}
                    type="button"
                    onClick={() =>
                      set(
                        "cats",
                        on
                          ? form.cats.filter((x) => x !== ind)
                          : [...form.cats, ind],
                      )
                    }
                    className={cn(
                      "rounded-pill border px-2.5 py-1 text-xs transition-colors",
                      on
                        ? "border-cta bg-cta/15 text-fg"
                        : "border-border text-fg-muted hover:text-fg",
                    )}
                  >
                    {ind}
                  </button>
                );
              })}
            </div>
          </Field>
          {role === "supply" ? (
            <label className="flex items-center gap-2 text-sm text-fg">
              <input
                type="checkbox"
                checked={form.hasVideo}
                onChange={(e) => set("hasVideo", e.target.checked)}
                className="size-4 accent-magenta-bright"
              />
              {t("hasVideo")}
            </label>
          ) : (
            <Field label={t("scale")}>
              <Input
                value={form.scale}
                onChange={(e) => set("scale", e.target.value)}
                placeholder="—"
              />
            </Field>
          )}
        </div>
      )}

      {error && <p className="mt-3 text-sm text-magenta-bright">{error}</p>}

      <p className="mt-4 flex items-start gap-1.5 text-xs text-fg-faint">
        <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-accent" />
        {t("safeNote")}
      </p>

      {/* 导航 */}
      <div className="mt-5 flex justify-between">
        <Button
          variant="outline"
          size="md"
          onClick={() => setStep((s) => Math.max(s - 1, 0))}
          disabled={step === 0}
        >
          <ArrowLeft className="size-4" />
          {t("back")}
        </Button>
        {step < 2 ? (
          <Button size="md" onClick={next}>
            {t("next")}
            <ArrowRight className="size-4" />
          </Button>
        ) : (
          <Button size="md" onClick={submit} disabled={busy}>
            {busy ? ta("registering") : t("submit")}
          </Button>
        )}
      </div>
    </div>
  );
}

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium text-fg">
        {label}
        {required && <span className="ml-0.5 text-magenta-bright">*</span>}
      </span>
      {children}
    </label>
  );
}

function Select({
  value,
  onChange,
  children,
}: {
  value: string;
  onChange: (v: string) => void;
  children: React.ReactNode;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="flex h-10 w-full rounded-md border border-border bg-base px-3 text-sm text-fg focus:outline-none"
    >
      {children}
    </select>
  );
}
