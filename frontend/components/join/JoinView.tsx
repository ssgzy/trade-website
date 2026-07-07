"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Store, ShoppingBag, Check, ArrowLeft } from "lucide-react";
import { Container } from "@/components/common/Container";
import { Button } from "@/components/ui/button";
import { JoinWizard } from "./JoinWizard";
import { useAppStore } from "@/lib/store";
import type { Role } from "@/lib/types";
import { cn } from "@/lib/utils";

export function JoinView() {
  const t = useTranslations("join");
  const storeRole = useAppStore((s) => s.role);
  const setRole = useAppStore((s) => s.setRole);
  const [chosen, setChosen] = React.useState<Role | null>(null);

  const choose = (role: Role) => {
    setRole(role); // 与 Header role 联动
    setChosen(role);
  };

  return (
    <Container className="py-10">
      <header className="text-center">
        <h1 className="text-2xl font-bold sm:text-3xl">{t("title")}</h1>
        <p className="mt-2 text-fg-muted">{t("subtitle")}</p>
      </header>

      {chosen ? (
        <div className="mx-auto mt-8 max-w-xl">
          <button
            type="button"
            onClick={() => setChosen(null)}
            className="mb-4 inline-flex items-center gap-1 text-sm text-fg-muted hover:text-fg"
          >
            <ArrowLeft className="size-4" />
            {t(chosen === "supply" ? "seller.title" : "buyer.title")}
          </button>
          <JoinWizard role={chosen} />
        </div>
      ) : (
        <div className="mx-auto mt-8 grid max-w-3xl gap-4 sm:grid-cols-2">
          <RoleCard
            role="supply"
            icon={Store}
            title={t("seller.title")}
            sub={t("seller.sub")}
            benefits={[t("seller.b1"), t("seller.b2"), t("seller.b3"), t("seller.b4")]}
            cta={t("seller.cta")}
            recommended={storeRole === "supply"}
            onChoose={() => choose("supply")}
          />
          <RoleCard
            role="demand"
            icon={ShoppingBag}
            title={t("buyer.title")}
            sub={t("buyer.sub")}
            benefits={[t("buyer.b1"), t("buyer.b2"), t("buyer.b3"), t("buyer.b4")]}
            cta={t("buyer.cta")}
            recommended={storeRole === "demand"}
            onChoose={() => choose("demand")}
          />
        </div>
      )}
    </Container>
  );
}

function RoleCard({
  icon: Icon,
  title,
  sub,
  benefits,
  cta,
  recommended,
  onChoose,
}: {
  role: Role;
  icon: typeof Store;
  title: string;
  sub: string;
  benefits: string[];
  cta: string;
  recommended: boolean;
  onChoose: () => void;
}) {
  return (
    <div
      className={cn(
        "flex flex-col rounded-lg border bg-surface p-6 transition-all",
        recommended ? "border-cta shadow-glow" : "border-border",
      )}
    >
      <div className="flex items-center gap-3">
        <span className="flex size-11 items-center justify-center rounded-md bg-elevated text-magenta-bright">
          <Icon className="size-6" />
        </span>
        <div>
          <h2 className="font-bold text-fg">{title}</h2>
          <p className="text-xs text-fg-muted">{sub}</p>
        </div>
      </div>
      <ul className="mt-5 flex-1 space-y-2.5">
        {benefits.map((b) => (
          <li key={b} className="flex items-start gap-2 text-sm text-fg-muted">
            <Check className="mt-0.5 size-4 shrink-0 text-accent" />
            {b}
          </li>
        ))}
      </ul>
      <Button size="md" className="mt-6" onClick={onChoose}>
        {cta}
      </Button>
    </div>
  );
}
