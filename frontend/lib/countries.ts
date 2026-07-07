import countriesData from "@/data/countries.json";
import type { Country, Region, Locale } from "./types";

export const countries = countriesData as Country[];

/** 区域展示顺序（与 CountrySelector / 地图分组一致）。 */
export const REGION_ORDER: Region[] = [
  "core",
  "centralAsia",
  "europe",
  "caucasus",
  "westAsia",
  "seAsia",
  "other",
  "eastAsia",
];

/** 按当前语言取国名。 */
export function localizedName(country: Country, locale: Locale): string {
  switch (locale) {
    case "ru":
      return country.nameRu;
    case "en":
      return country.nameEn;
    default:
      return country.nameZh;
  }
}

/** 按 ISO2 查单个国家。 */
export function findCountry(code: string): Country | undefined {
  return countries.find((c) => c.code === code);
}

/** 按区域分组（保持 REGION_ORDER 顺序，跳过空组）。 */
export function groupByRegion(
  list: Country[] = countries,
): { region: Region; items: Country[] }[] {
  return REGION_ORDER.map((region) => ({
    region,
    items: list.filter((c) => c.region === region),
  })).filter((g) => g.items.length > 0);
}

/** 简易搜索：按当前语言名或 ISO2 过滤。 */
export function searchCountries(query: string, locale: Locale): Country[] {
  const q = query.trim().toLowerCase();
  if (!q) return countries;
  return countries.filter(
    (c) =>
      c.code.toLowerCase().includes(q) ||
      localizedName(c, locale).toLowerCase().includes(q) ||
      c.nameZh.includes(q) ||
      c.nameEn.toLowerCase().includes(q) ||
      c.nameRu.toLowerCase().includes(q),
  );
}
