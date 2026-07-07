"use client";

import * as React from "react";
import { ChevronDown, Globe2, Search, Check } from "lucide-react";
import { useTranslations, useLocale } from "next-intl";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAppStore } from "@/lib/store";
import {
  countries,
  groupByRegion,
  localizedName,
  searchCountries,
  findCountry,
} from "@/lib/countries";
import type { Locale } from "@/lib/types";
import { cn } from "@/lib/utils";

/** 国家选择器：触发器=旗帜+当前地区名；面板=搜索 + 按区域分组 + 顶部「全部地区」。 */
export function CountrySelector() {
  const tCommon = useTranslations("common");
  const tRegions = useTranslations("regions");
  const locale = useLocale() as Locale;

  const countryFilter = useAppStore((s) => s.countryFilter);
  const setCountryFilter = useAppStore((s) => s.setCountryFilter);

  const [query, setQuery] = React.useState("");
  const selected = countryFilter === "all" ? null : findCountry(countryFilter);

  const groups = React.useMemo(() => {
    const list = query ? searchCountries(query, locale) : countries;
    return groupByRegion(list);
  }, [query, locale]);

  const choose = (code: string | "all", close: () => void) => {
    setCountryFilter(code);
    close();
  };

  return (
    <CountryDropdown
      trigger={
        <DropdownMenuTrigger
          className="inline-flex h-9 max-w-[10rem] items-center gap-1.5 rounded-pill border border-border bg-surface px-2.5 text-sm text-fg transition-colors hover:bg-elevated focus:outline-none"
          aria-label={tCommon("region")}
        >
          {selected ? (
            <span className="text-base leading-none">{selected.flag}</span>
          ) : (
            <Globe2 className="size-4 text-fg-muted" />
          )}
          <span className="truncate">
            {selected ? localizedName(selected, locale) : tCommon("allRegions")}
          </span>
          <ChevronDown className="size-3.5 shrink-0 text-fg-muted" />
        </DropdownMenuTrigger>
      }
    >
      {(close) => (
        <>
          {/* 搜索框 */}
          <div className="flex items-center gap-2 rounded-[8px] bg-surface px-2.5 py-1.5">
            <Search className="size-4 text-fg-faint" />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.stopPropagation()}
              placeholder={tCommon("search")}
              className="w-full bg-transparent text-sm text-fg placeholder:text-fg-faint focus:outline-none"
            />
          </div>

          {/* 全部地区 */}
          <button
            type="button"
            onClick={() => choose("all", close)}
            className="mt-1 flex w-full items-center gap-2 rounded-[8px] px-2 py-2 text-sm text-fg transition-colors hover:bg-surface"
          >
            <Globe2 className="size-4 text-fg-muted" />
            {tCommon("allRegions")}
            {countryFilter === "all" && (
              <Check className="ml-auto size-4 text-accent" />
            )}
          </button>

          <div className="my-1 h-px bg-border" />

          <ScrollArea className="h-72">
            <div className="pr-2">
              {groups.map((group) => (
                <div key={group.region} className="mb-1">
                  <div className="px-2 py-1 text-xs font-semibold uppercase tracking-wide text-fg-faint">
                    {tRegions(group.region)}
                  </div>
                  {group.items.map((c) => (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => choose(c.code, close)}
                      className={cn(
                        "flex w-full items-center gap-2 rounded-[8px] px-2 py-1.5 text-sm transition-colors hover:bg-surface",
                        countryFilter === c.code ? "text-fg" : "text-fg-muted",
                      )}
                    >
                      <span className="text-base leading-none">{c.flag}</span>
                      <span className="truncate">
                        {localizedName(c, locale)}
                      </span>
                      {countryFilter === c.code && (
                        <Check className="ml-auto size-4 text-accent" />
                      )}
                    </button>
                  ))}
                </div>
              ))}
              {groups.length === 0 && (
                <div className="px-2 py-6 text-center text-sm text-fg-faint">
                  —
                </div>
              )}
            </div>
          </ScrollArea>
        </>
      )}
    </CountryDropdown>
  );
}

/** 受控下拉外壳：把 close() 传给 children，便于点击项后关闭。 */
function CountryDropdown({
  trigger,
  children,
}: {
  trigger: React.ReactNode;
  children: (close: () => void) => React.ReactNode;
}) {
  const [open, setOpen] = React.useState(false);
  return (
    <DropdownMenu open={open} onOpenChange={setOpen} modal={false}>
      {trigger}
      <DropdownMenuContent align="end" className="w-72 p-2">
        {children(() => setOpen(false))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
