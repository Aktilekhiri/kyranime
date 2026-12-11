import SiteLayout from "../../(site)/layout";
import { enterGuest } from "@/lib/guest";

// Гостевая копия сайта: та же шапка и подвал, но язык из адреса, без пользователя и без cookie.
// Сюда гостей без ?параметров отправляет middleware; напрямую /g/... не открывается.
export const dynamic = "force-static";
export const revalidate = 60;

export function generateStaticParams() {
  return [{ locale: "ky" }, { locale: "ru" }];
}

export default async function GuestLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  enterGuest((await params).locale);
  return <SiteLayout>{children}</SiteLayout>;
}
