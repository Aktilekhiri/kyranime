import SchedulePage, { generateMetadata as siteMetadata } from "../../../(site)/schedule/page";
import { enterGuest } from "@/lib/guest";

// Гостевая копия страницы (см. src/lib/guest.ts): собирается раз в минуту, а не на каждый просмотр.
export const dynamic = "force-static";
export const revalidate = 60;

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  enterGuest((await params).locale);
  return siteMetadata();
}

export default async function GuestSchedulePage({ params }: Props) {
  enterGuest((await params).locale);
  return <SchedulePage />;
}
