/** 主导航项（i18n key 见 i18n/*.json 的 nav.*）。 */
export interface NavItem {
  href: string;
  key: string; // nav.<key>
}

export const NAV_ITEMS: NavItem[] = [
  { href: "/discover", key: "discover" },
  { href: "/market", key: "market" },
  { href: "/match", key: "match" },
  { href: "/events", key: "events" },
  { href: "/dashboard", key: "dashboard" },
  { href: "/news", key: "news" },
  { href: "/about", key: "about" },
];

/** 判断某导航项相对当前路径是否激活（含子路由）。 */
export function isActivePath(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(href + "/");
}
