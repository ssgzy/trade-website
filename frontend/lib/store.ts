import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Role, Locale, Theme, DemoUser } from "./types";

interface AppState {
  role: Role; // 买家/卖家
  locale: Locale; // zh / ru / en
  theme: Theme; // dark / light
  countryFilter: string | "all"; // ISO2 或 'all'
  userCountry: string; // 登录态演示：用户所在国 ISO2，默认 ""（未登录）
  readIds: string[]; // 已读通知 id（持久化，演示用）
  currentUser: DemoUser | null; // 演示登录用户，null=未登录（persist）

  setRole: (role: Role) => void;
  setLocale: (locale: Locale) => void;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  setCountryFilter: (code: string | "all") => void;
  setUserCountry: (code: string) => void;
  markRead: (id: string) => void;
  markAllRead: (ids: string[]) => void;
  /** 演示登录：写入 currentUser，并同步 role/userCountry */
  setCurrentUser: (user: DemoUser) => void;
  registerDemoUser: (user: DemoUser) => void;
  logout: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      role: "demand",
      locale: "zh",
      theme: "light",
      countryFilter: "all",
      userCountry: "",
      readIds: [],
      currentUser: null,

      setRole: (role) => set({ role }),
      setLocale: (locale) => set({ locale }),
      setTheme: (theme) => set({ theme }),
      toggleTheme: () =>
        set((s) => ({ theme: s.theme === "dark" ? "light" : "dark" })),
      setCountryFilter: (countryFilter) => set({ countryFilter }),
      setUserCountry: (userCountry) => set({ userCountry }),
      markRead: (id) =>
        set((s) =>
          s.readIds.includes(id) ? s : { readIds: [...s.readIds, id] },
        ),
      markAllRead: (ids) =>
        set((s) => ({ readIds: [...new Set([...s.readIds, ...ids])] })),
      setCurrentUser: (user) =>
        set({
          currentUser: user,
          role: user.role,
          userCountry: user.country || "",
        }),
      registerDemoUser: (user) =>
        set({
          currentUser: user,
          role: user.role,
          userCountry: user.country || "",
        }),
      logout: () => set({ currentUser: null }),
    }),
    {
      name: "eurasia-trade-store",
      // 仅持久化用户偏好
      partialize: (s) => ({
        role: s.role,
        locale: s.locale,
        theme: s.theme,
        countryFilter: s.countryFilter,
        userCountry: s.userCountry,
        readIds: s.readIds,
        currentUser: s.currentUser,
      }),
    },
  ),
);
