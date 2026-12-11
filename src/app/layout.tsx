import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Кыргызча аниме — Аниме кыргыз тилинде", template: "%s · Кыргызча аниме" },
  description: "Аниме кыргызча: бекер көрүңүз. Аниме на кыргызском языке, кыргызча дубляж и озвучка, смотреть онлайн бесплатно.",
  keywords: ["аниме кыргызча", "аниме кыргыз тилинде", "аниме на кыргызском", "кыргызча дубляж", "аниме смотреть онлайн", "KyrAnime"],
  openGraph: { siteName: "Кыргызча аниме", type: "website", images: ["/icon.png"] },
};

export const viewport: Viewport = { themeColor: "#0a0a0a" };

// Корневой layout не читает cookie: иначе ни одна страница не кэшировалась бы.
// Тему и язык из cookie ставит этот скрипт до отрисовки, поэтому мигания нет.
const PREFS_SCRIPT =
  "try{var d=document.documentElement,c=document.cookie,t=c.match(/(?:^|; )theme=(dark|light|blue)(?:;|$)/),l=c.match(/(?:^|; )locale=(ky|ru)(?:;|$)/);if(t)d.dataset.theme=t[1];if(l)d.lang=l[1]}catch(e){}";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ky" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: PREFS_SCRIPT }} />
      </head>
      <body className="flex min-h-screen flex-col">{children}</body>
    </html>
  );
}
