import TopPage, { generateMetadata as siteMetadata } from "../../../(site)/top/page";
import { enterGuest } from "@/lib/guest";

// Гостевая копия страницы (см. src/lib/guest.ts): собирается раз в минуту, а не на каждый просмотр.
export const dynamic = "force-static";
export const revalidate = 60;

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  enterGuest((await params).locale);
  return siteMetadata();
}

export default async function GuestTopPage({ params }: Props) {
  enterGuest((await params).locale);
  return <TopPage />;
}
