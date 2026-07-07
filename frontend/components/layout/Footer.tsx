"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Linkedin, Youtube, Send } from "lucide-react";
import { useTranslations } from "next-intl";
import { Container } from "@/components/common/Container";
import { LanguageSwitch } from "./LanguageSwitch";
import { ThemeToggle } from "./ThemeToggle";

interface FooterLink {
  label: string;
  href: string;
}

/** 全局 Footer：四列 + 底栏。继承全局 token（亮色为默认，手动深色仍适配）。 */
export function Footer() {
  const t = useTranslations("footer");
  const tBrand = useTranslations("brand");
  const pathname = usePathname();

  // 管理端 /admin 不套前台 Footer
  if (pathname?.startsWith("/admin")) return null;

  const platform: FooterLink[] = [
    { label: t("platform.discover"), href: "/discover" },
    { label: t("platform.market"), href: "/market" },
    { label: t("platform.match"), href: "/match" },
    { label: t("platform.trade"), href: "/trade" },
    { label: t("platform.workspace"), href: "/workspace" },
  ];
  const resources: FooterLink[] = [
    { label: t("resources.events"), href: "/events" },
    { label: t("resources.news"), href: "/news" },
    { label: t("resources.help"), href: "#" },
  ];
  const about: FooterLink[] = [
    { label: t("about.about"), href: "/about" },
    { label: t("about.contact"), href: "#" },
    { label: t("about.join"), href: "/join" },
  ];

  return (
    <footer className="mt-auto border-t border-border bg-surface">
      <Container className="py-14 sm:py-16">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4 md:gap-10">
          {/* 列1 商会 */}
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2.5">
              <Image
                src="/logo/badge.png"
                alt=""
                width={36}
                height={36}
                className="h-9 w-9 rounded-full object-contain"
              />
              <span className="text-sm font-bold text-fg">
                {tBrand("short")}
              </span>
            </div>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-fg-muted">
              {t("tagline")}
            </p>
            <div className="mt-4 flex items-center gap-3 text-fg-faint">
              <Link href="#" aria-label="LinkedIn" className="hover:text-accent">
                <Linkedin className="size-5" />
              </Link>
              <Link href="#" aria-label="YouTube" className="hover:text-accent">
                <Youtube className="size-5" />
              </Link>
              <Link href="#" aria-label="Telegram" className="hover:text-accent">
                <Send className="size-5" />
              </Link>
            </div>
          </div>

          <FooterColumn title={t("colPlatform")} links={platform} />
          <FooterColumn title={t("colResources")} links={resources} />

          {/* 列4 关于 & 联系 */}
          <div>
            <h3 className="text-sm font-semibold text-fg">{t("colAbout")}</h3>
            <ul className="mt-4 space-y-2.5">
              {about.map((l) => (
                <li key={l.label}>
                  <Link
                    href={l.href}
                    className="text-sm text-fg-muted transition-colors hover:text-fg"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs leading-relaxed text-fg-faint">
              {t("contactAddr")}
              <br />
              {t("contactEmail")}
            </p>
          </div>
        </div>

        <div className="mt-10 h-px divider-gold" />

        {/* 底栏 */}
        <div className="mt-6 flex flex-col items-start gap-4 text-xs text-fg-faint sm:flex-row sm:items-center sm:justify-between">
          <p>{t("copyright")}</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Link href="#" className="transition-colors hover:text-fg">
              {t("privacy")}
            </Link>
            <Link href="#" className="transition-colors hover:text-fg">
              {t("terms")}
            </Link>
            <span>{t("icp")}</span>
            <ThemeToggle />
            <LanguageSwitch />
          </div>
        </div>
      </Container>
    </footer>
  );
}

function FooterColumn({ title, links }: { title: string; links: FooterLink[] }) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-fg">{title}</h3>
      <ul className="mt-4 space-y-2.5">
        {links.map((l) => (
          <li key={l.label}>
            <Link
              href={l.href}
              className="text-sm text-fg-muted transition-colors hover:text-fg"
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
