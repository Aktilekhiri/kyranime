import { cache } from "react";
import type { Locale } from "./i18n";

// Гостевые копии страниц (/g/ky/..., /g/ru/...) собираются один раз и кэшируются,
// а не рендерятся на каждый просмотр. middleware отправляет туда гостей без ?параметров.
// Язык в них берётся из адреса, а не из cookie, и пользователя нет.
// cache() хранит значение на время одного рендера, поэтому layout и страница ставят его сами.
const scope = cache((): { locale: Locale | null } => ({ locale: null }));

export const GUEST_REVALIDATE = 60;

export function enterGuest(locale: string): Locale {
  const value: Locale = locale === "ru" ? "ru" : "ky";
  scope().locale = value;
  return value;
}

/** Язык гостевой копии или null на обычной (динамической) странице. */
export function guestLocale(): Locale | null {
  return scope().locale;
}
