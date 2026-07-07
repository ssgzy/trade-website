"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { LogIn } from "lucide-react";
import { Container } from "@/components/common/Container";
import { Button } from "@/components/ui/button";

/** 需登录页面的未登录引导（workspace / trade 用）。不直接发请求触发 401。 */
export function LoginGate() {
  const t = useTranslations("common");
  return (
    <Container className="flex min-h-[55vh] flex-col items-center justify-center gap-4 py-16 text-center">
      <span className="flex size-14 items-center justify-center rounded-full bg-elevated text-accent">
        <LogIn className="size-7" />
      </span>
      <div>
        <h2 className="text-lg font-semibold">{t("loginGateTitle")}</h2>
        <p className="mt-1.5 max-w-sm text-sm text-fg-muted">{t("loginGateDesc")}</p>
      </div>
      <Button asChild size="md">
        <Link href="/auth">{t("goLogin")}</Link>
      </Button>
    </Container>
  );
}
