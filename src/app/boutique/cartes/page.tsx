import type { Metadata } from "next";
import { metaTraduite } from "@/lib/i18n-server";
import { PageRayon, type Params } from "../vitrine";

const metadata: Metadata = {
  title: { absolute: "Cartes Riftbound à l'unité - Boutique Riftbound France" },
  description: "Cartes Riftbound à l'unité en français et en anglais, état vérifié à la main, envoyées sous sleeve et toploader.",
  alternates: { canonical: "/boutique/cartes" },
};
export const generateMetadata = () => metaTraduite(metadata);

export default async function Cartes({ searchParams }: { searchParams: Promise<Params> }) {
  return <PageRayon rayon="cartes" p={await searchParams} />;
}
