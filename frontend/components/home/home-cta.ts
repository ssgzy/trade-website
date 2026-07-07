import type { Role } from "@/lib/types";

/**
 * 双端 CTA 配置（spec §10）。Hero 与 ClosingCTA 共用。
 * 文案 key 走 i18n：home.hero.cta.{role}.primary / .secondary
 * （ClosingCTA 也复用同一套文案与跳转）。
 */
export interface CtaConfig {
  primaryHref: string;
  secondaryHref: string;
}

export const HOME_CTA: Record<Role, CtaConfig> = {
  demand: { primaryHref: "/market", secondaryHref: "/match" },
  supply: { primaryHref: "/join", secondaryHref: "/discover" },
};
