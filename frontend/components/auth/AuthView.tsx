"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTranslations, useLocale } from "next-intl";
import { ShieldAlert, Mail, Smartphone, KeyRound } from "lucide-react";
import { Container } from "@/components/common/Container";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { HeroGlobeFallback } from "@/components/home/HeroGlobeFallback";
import { useAppStore } from "@/lib/store";
import { ApiError, login, register } from "@/lib/api";
import { countries, localizedName } from "@/lib/countries";
import type { Locale, Role } from "@/lib/types";
import { cn } from "@/lib/utils";

const emailOk = (e: string) => /\S+@\S+\.\S+/.test(e);

function pwStrength(pw: string): "weak" | "medium" | "strong" {
  let score = 0;
  if (pw.length >= 6) score++;
  if (pw.length >= 10) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw) || /[^A-Za-z0-9]/.test(pw)) score++;
  return score <= 1 ? "weak" : score === 2 ? "medium" : "strong";
}

export function AuthView() {
  const t = useTranslations("auth");
  const [tab, setTab] = React.useState<"login" | "register">("login");

  return (
    <Container className="py-12">
      <div className="mx-auto grid max-w-4xl overflow-hidden rounded-lg border border-border lg:grid-cols-2">
        {/* 品牌侧 */}
        <div className="force-dark relative hidden bg-base lg:block">
          <HeroGlobeFallback />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 p-6 text-center">
            <p className="text-sm text-fg-muted">{t("brandTag")}</p>
          </div>
        </div>

        {/* 表单侧 */}
        <div className="bg-surface p-6 sm:p-8">
          {/* Tab */}
          <div className="mb-6 inline-flex rounded-pill border border-border p-0.5">
            {(["login", "register"] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setTab(k)}
                className={cn(
                  "rounded-pill px-4 py-1.5 text-sm font-medium transition-colors",
                  tab === k ? "bg-cta text-white" : "text-fg-muted hover:text-fg",
                )}
              >
                {t(k === "login" ? "loginTab" : "registerTab")}
              </button>
            ))}
          </div>

          {tab === "login" ? <LoginForm /> : <RegisterForm />}

          {/* 演示账号提示（仅文案，便于演示登录；不绕过真鉴权） */}
          {tab === "login" && (
            <div className="mt-4 rounded-md border border-border bg-elevated/40 p-3 text-xs text-fg-muted">
              <p className="mb-1 font-medium text-fg-faint">{t("demoAccounts")}</p>
              <ul className="space-y-0.5 font-mono text-[11px]">
                <li>admin / admin</li>
                <li>seller-s1@demo.local / seller123</li>
                <li>buyer-kz@demo.local / buyer123</li>
              </ul>
            </div>
          )}

          {/* 第三方（占位禁用，不发起 OAuth） */}
          <div className="mt-6">
            <p className="mb-2 text-center text-xs text-fg-faint">
              {t("thirdParty")}
            </p>
            <div className="flex justify-center gap-3">
              {[Mail, Smartphone, KeyRound].map((Icon, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => toast(t("thirdPartyDisabled"), "info")}
                  className="flex size-10 items-center justify-center rounded-full border border-border text-fg-muted opacity-60"
                  aria-label={t("thirdParty")}
                >
                  <Icon className="size-4" />
                </button>
              ))}
            </div>
          </div>

          {/* 演示安全提示 */}
          <p className="mt-6 flex items-start gap-1.5 rounded-md bg-elevated/60 p-3 text-xs text-fg-faint">
            <ShieldAlert className="mt-0.5 size-3.5 shrink-0 text-accent" />
            {t("demoNotice")}
          </p>
        </div>
      </div>
    </Container>
  );
}

function LoginForm() {
  const t = useTranslations("auth");
  const router = useRouter();
  const setCurrentUser = useAppStore((s) => s.setCurrentUser);

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  // 真实登录：POST /api/auth/login → 存 token → /me 写 currentUser（role 随账号）。
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailOk(email)) return setError(t("emailInvalid"));
    if (password.length < 6) return setError(t("passwordWeak"));
    setError("");
    setBusy(true);
    try {
      const user = await login(email, password);
      setCurrentUser(user);
      toast(t("loginSuccess"), "success");
      router.push("/workspace");
    } catch (err) {
      setError(err instanceof ApiError && err.code === 401 ? t("loginFailed") : t("loginError"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <Field label={t("email")}>
        <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      </Field>
      <Field label={t("password")}>
        <Input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </Field>
      {error && <p className="text-sm text-magenta-bright">{error}</p>}
      <Button type="submit" size="md" className="w-full" disabled={busy}>
        {busy ? t("loggingIn") : t("login")}
      </Button>
    </form>
  );
}

function RegisterForm() {
  const t = useTranslations("auth");
  const locale = useLocale() as Locale;
  const router = useRouter();
  const setCurrentUser = useAppStore((s) => s.setCurrentUser);

  const [f, setF] = React.useState({
    email: "",
    name: "",
    company: "",
    role: "demand" as Role,
    country: "",
    password: "",
    confirm: "",
  });
  const [agree, setAgree] = React.useState(false);
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const set = (k: keyof typeof f, v: unknown) => setF((p) => ({ ...p, [k]: v }));

  const strength = f.password ? pwStrength(f.password) : null;

  // 真注册：POST /api/auth/register（仅 BUYER/SELLER）→ 返回 token+user → 自动登录
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.name.trim()) return setError(t("nameRequired"));
    if (!emailOk(f.email)) return setError(t("emailInvalid"));
    if (f.password.length < 6) return setError(t("passwordWeak"));
    if (f.password !== f.confirm) return setError(t("passwordMismatch"));
    if (!agree) return setError(t("agreeRequired"));
    setError("");
    setBusy(true);
    try {
      const user = await register({
        email: f.email,
        password: f.password,
        name: f.name,
        role: f.role === "supply" ? "SELLER" : "BUYER",
        countryCode: f.country || undefined,
        companyName: f.company || undefined,
      });
      setCurrentUser(user);
      toast(t("registerSuccess"), "success");
      router.push("/workspace");
    } catch (err) {
      // 400=邮箱已注册/参数问题（后端中文消息）；其他=网络/服务异常
      setError(err instanceof ApiError && err.code === 400 ? err.message : t("registerError"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <Field label={t("email")}>
        <Input type="email" value={f.email} onChange={(e) => set("email", e.target.value)} />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label={t("name")}>
          <Input value={f.name} onChange={(e) => set("name", e.target.value)} />
        </Field>
        <Field label={t("company")}>
          <Input value={f.company} onChange={(e) => set("company", e.target.value)} />
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label={t("role")}>
          <select
            value={f.role}
            onChange={(e) => set("role", e.target.value as Role)}
            className="flex h-10 w-full rounded-md border border-border bg-base px-3 text-sm text-fg focus:outline-none"
          >
            <option value="demand">{t("roleBuyer")}</option>
            <option value="supply">{t("roleSeller")}</option>
          </select>
        </Field>
        <Field label={t("country")}>
          <select
            value={f.country}
            onChange={(e) => set("country", e.target.value)}
            className="flex h-10 w-full rounded-md border border-border bg-base px-3 text-sm text-fg focus:outline-none"
          >
            <option value="">—</option>
            {countries.map((c) => (
              <option key={c.code} value={c.code}>
                {c.flag} {localizedName(c, locale)}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <Field label={t("password")}>
        <Input
          type="password"
          value={f.password}
          onChange={(e) => set("password", e.target.value)}
        />
        {strength && (
          <span
            className={cn(
              "text-xs font-medium",
              strength === "weak" && "text-magenta-bright",
              strength === "medium" && "text-gold-deep",
              strength === "strong" && "text-accent",
            )}
          >
            {t(`pwStrength.${strength}`)}
          </span>
        )}
      </Field>
      <Field label={t("confirm")}>
        <Input
          type="password"
          value={f.confirm}
          onChange={(e) => set("confirm", e.target.value)}
        />
      </Field>

      {/* 条款：用户主动勾选，不预勾 */}
      <label className="flex items-start gap-2 text-sm text-fg-muted">
        <input
          type="checkbox"
          checked={agree}
          onChange={(e) => setAgree(e.target.checked)}
          className="mt-0.5 size-4 accent-magenta-bright"
        />
        <span>
          {t("agree")}{" "}
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              toast(t("termsPlaceholder"), "info");
            }}
            className="text-link hover:text-magenta-bright"
          >
            {t("terms")}
          </button>
        </span>
      </label>

      {error && <p className="text-sm text-magenta-bright">{error}</p>}
      <Button type="submit" size="md" className="w-full" disabled={busy}>
        {busy ? t("registering") : t("register")}
      </Button>
    </form>
  );
}

function Field({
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
