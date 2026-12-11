import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// 1) Пробрасывает текущий путь в заголовок x-pathname (нужен переключателю языка).
// 2) Обновляет сессию Supabase в куках на каждом запросе.
// 3) Гостей отправляет на закэшированные копии страниц (см. src/lib/guest.ts).
// Страницы, у которых есть гостевая копия: главная, каталог, расписание, топ, тайтл, серия
const GUEST_PAGES = /^\/(?:|catalog|schedule|top|anime\/[^/]+|watch\/[^/]+\/[^/]+)\/?$/;

export async function middleware(request: NextRequest) {
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-pathname", request.nextUrl.pathname + request.nextUrl.search);

  const { pathname, search } = request.nextUrl;
  // Гостевые копии открываются только через rewrite ниже, напрямую их нет
  if (pathname === "/g" || pathname.startsWith("/g/")) return new NextResponse(null, { status: 404 });

  // У гостя нет cookie сессии, обновлять нечего: не тратим время на Supabase
  const hasSession = request.cookies.getAll().some((c) => c.name.startsWith("sb-") && c.name.includes("auth-token"));

  // Гость без ?параметров и без сообщения об ошибке получает закэшированную копию страницы
  // (src/app/g/[locale]) вместо рендера на каждый просмотр. Адрес в браузере не меняется.
  // _rsc добавляет сам Next.js при переходах по ссылкам, это не параметр страницы
  const query = new URLSearchParams(search);
  query.delete("_rsc");
  const hasQuery = [...query.keys()].length > 0;
  if (!hasSession && request.method === "GET" && !hasQuery && !request.cookies.has("flash") && GUEST_PAGES.test(pathname)) {
    const locale = request.cookies.get("locale")?.value === "ru" ? "ru" : "ky"; // ky — DEFAULT_LOCALE
    const target = request.nextUrl.clone();
    target.pathname = `/g/${locale}${pathname === "/" ? "" : pathname}`;
    return NextResponse.rewrite(target, { request: { headers: requestHeaders } });
  }

  let response = NextResponse.next({ request: { headers: requestHeaders } });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key || !hasSession) return response;

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list: { name: string; value: string; options: CookieOptions }[]) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request: { headers: requestHeaders } });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  await supabase.auth.getClaims();
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
