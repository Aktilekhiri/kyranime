import HomePage from "../../(site)/page";
import { enterGuest } from "@/lib/guest";

// Гостевая копия страницы (см. src/lib/guest.ts): собирается раз в минуту, а не на каждый просмотр.
export const dynamic = "force-static";
export const revalidate = 60;

export default async function GuestHome({ params }: { params: Promise<{ locale: string }> }) {
  enterGuest((await params).locale);
  return <HomePage searchParams={Promise.resolve({})} />;
}
