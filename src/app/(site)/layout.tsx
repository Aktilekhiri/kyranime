import { BottomNav } from "@/components/BottomNav";
import { FlashError } from "@/components/FlashError";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { HtmlLang } from "@/components/HtmlLang";
import { cookies } from "next/headers";
import { getDict, getLocale } from "@/lib/i18n";
import { getViewer, isSupabaseConfigured } from "@/lib/supabase/server";

// Шапка, подвал и нижняя панель. Используется и обычными страницами, и гостевыми копиями (src/app/g).
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  const t = getDict(locale);
  let flash = "";
  try {
    flash = decodeURIComponent((await cookies()).get("flash")?.value ?? "");
  } catch {}
  const user = isSupabaseConfigured() ? await getViewer() : null;

  const bottomItems = [
    { href: "/", label: t.home, icon: "home" as const },
    { href: "/catalog", label: t.catalog, icon: "grid" as const },
    // Список есть только у вошедшего; гостю этот пункт не нужен (иначе два пункта вели бы на /login)
    ...(user ? [{ href: "/list", label: t.myList, icon: "list" as const }] : []),
    { href: "/chat", label: t.chat, icon: "chat" as const },
    // Не вошёл: кнопка ведёт ко входу
    { href: user ? "/profile" : "/login", label: user ? t.profile : t.login, icon: "user" as const },
  ];

  return (
    <>
      <HtmlLang locale={locale} />
      <FlashError message={flash} />
      <Header />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6">{children}</main>
      {/* pb-20: чтобы нижняя панель телефона не закрывала подвал */}
      <div className="pb-20 md:pb-0">
        <Footer />
      </div>
      <BottomNav items={bottomItems} />
    </>
  );
}
