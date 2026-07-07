import type { Metadata } from "next";
import { Inter, Noto_Sans_SC } from "next/font/google";
import "./globals.css";
import { AppProviders } from "@/components/providers/AppProviders";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

// 拉丁 + 西里尔（俄文）
const inter = Inter({
  subsets: ["latin", "latin-ext", "cyrillic"],
  variable: "--font-latin",
  display: "swap",
});

// 中文
const notoSansSC = Noto_Sans_SC({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-cjk",
  display: "swap",
});

const SITE_NAME = "香港欧亚国际总商会 · 数贸平台";
const SITE_DESC =
  "连接中国与欧亚、全球市场的视频驱动型跨境数字贸易平台。展示、匹配、交易、交付全链路在线。";

export const metadata: Metadata = {
  // 占位站点地址；上线时改为真实域名
  metadataBase: new URL("https://eurasia-trade.example.com"),
  title: {
    default: "香港欧亚国际总商会 · 跨境数贸平台",
    template: `%s · ${SITE_NAME}`,
  },
  description: SITE_DESC,
  applicationName: SITE_NAME,
  openGraph: {
    title: SITE_NAME,
    description: SITE_DESC,
    siteName: SITE_NAME,
    type: "website",
    // OG 图占位：上线时换为品牌分享图
    images: [{ url: "/logo/badge.png", width: 256, height: 256 }],
  },
};

// 水合前根据 localStorage 应用 dark class，避免主题闪烁（亮色为默认，仅手动深色时加 .dark）
const themeScript = `
(function(){
  try {
    var raw = localStorage.getItem('eurasia-trade-store');
    if (raw) {
      var theme = (JSON.parse(raw).state || {}).theme;
      if (theme === 'dark') document.documentElement.classList.add('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body
        className={`${inter.variable} ${notoSansSC.variable} flex min-h-screen flex-col`}
      >
        <AppProviders>
          <Header />
          <main className="flex flex-1 flex-col">{children}</main>
          <Footer />
        </AppProviders>
      </body>
    </html>
  );
}
