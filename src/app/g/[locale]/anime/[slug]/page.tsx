import AnimePage, { generateMetadata as siteMetadata } from "../../../../(site)/anime/[slug]/page";
import { enterGuest } from "@/lib/guest";

// Гостевая копия страницы (см. src/lib/guest.ts): собирается раз в минуту, а не на каждый просмотр.
export const dynamic = "force-static";
export const revalidate = 60;

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale, slug } = await params;
  enterGuest(locale);
  return siteMetadata({ params: Promise.resolve({ slug }) });
}

export default async function GuestAnimePage({ params }: Props) {
  const { locale, slug } = await params;
  enterGuest(locale);
  return <AnimePage params={Promise.resolve({ slug })} searchParams={Promise.resolve({})} />;
}
