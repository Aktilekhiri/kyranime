import WatchPage, { generateMetadata as siteMetadata } from "../../../../../(site)/watch/[slug]/[ep]/page";
import { enterGuest } from "@/lib/guest";

// Гостевая копия страницы (см. src/lib/guest.ts): собирается раз в минуту, а не на каждый просмотр.
export const dynamic = "force-static";
export const revalidate = 60;

type Props = { params: Promise<{ locale: string; slug: string; ep: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale, slug, ep } = await params;
  enterGuest(locale);
  return siteMetadata({ params: Promise.resolve({ slug, ep }) });
}

export default async function GuestWatchPage({ params }: Props) {
  const { locale, slug, ep } = await params;
  enterGuest(locale);
  return <WatchPage params={Promise.resolve({ slug, ep })} searchParams={Promise.resolve({})} />;
}
