import type { Metadata } from "next";
import { metaTraduite } from "@/lib/i18n-server";
import { PageRayon, type Params } from "../vitrine";

const metadata: Metadata = {
  title: { absolute: "Accessoires Riftbound : sleeves, deckbox, tapis - Boutique Riftbound France" },
  description: "Sleeves, deckbox et tapis de jeu pour Riftbound, expédiés depuis la France.",
  alternates: { canonical: "/boutique/accessoires" },
};
export const generateMetadata = () => metaTraduite(metadata);

export default async function Accessoires({ searchParams }: { searchParams: Promise<Params> }) {
  return <PageRayon rayon="accessoires" p={await searchParams} />;
}
