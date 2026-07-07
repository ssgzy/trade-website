"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { ShieldCheck } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { useAppStore } from "@/lib/store";
import { useDemoStore } from "@/lib/demo-store";
import type { EventItem } from "@/lib/types";

/**
 * 展会报名抽屉（演示）。字段仅 姓名/公司/邮箱/角色 —— 无证件/银行卡等敏感字段、不发请求。
 */
export function RegisterDrawer({
  event,
  open,
  onOpenChange,
}: {
  event: EventItem;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const t = useTranslations("event.form");
  const role = useAppStore((s) => s.role);
  const registerEvent = useDemoStore((s) => s.registerEvent);

  const [name, setName] = React.useState("");
  const [company, setCompany] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    if (open) {
      setName("");
      setCompany("");
      setEmail("");
      setError("");
    }
  }, [open]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError(t("nameRequired"));
      return;
    }
    registerEvent(event.id); // 闭环：写入工作台「我报名的展会」
    onOpenChange(false);
    toast(t("success"), "success");
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
        <SheetTitle>{t("title")}</SheetTitle>
        <SheetDescription className="sr-only">{t("safeNote")}</SheetDescription>

        <p className="mt-2 truncate rounded-md border border-border bg-surface px-3 py-2 text-sm text-fg-muted">
          {event.title}
        </p>

        <form onSubmit={submit} className="mt-5 space-y-4">
          <Field label={t("name")} required>
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <Field label={t("company")}>
            <Input
              value={company}
              onChange={(e) => setCompany(e.target.value)}
            />
          </Field>
          <Field label={t("email")}>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </Field>
          <Field label={t("role")}>
            <p className="rounded-md border border-border bg-surface px-3 py-2 text-sm text-fg">
              {role === "demand" ? t("roleBuyer") : t("roleSeller")}
            </p>
          </Field>

          <p className="flex items-start gap-1.5 text-xs text-fg-faint">
            <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-accent" />
            {t("safeNote")}
          </p>

          {error && <p className="text-sm text-magenta-bright">{error}</p>}

          <div className="flex gap-3">
            <Button type="submit" size="md" className="flex-1">
              {t("submit")}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={() => onOpenChange(false)}
            >
              {t("cancel")}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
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
