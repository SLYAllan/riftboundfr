import type { Metadata } from "next";
import { metaTraduite } from "@/lib/i18n-server";
import { PageRayon, type Params } from "../vitrine";

const metadata: Metadata = {
  title: { absolute: "Boosters et displays Riftbound - Boutique Riftbound France" },
  description: "Boosters, displays et produits scellés Riftbound, en français et en anglais, expédiés depuis la France.",
  alternates: { canonical: "/boutique/scelle" },
};
export const generateMetadata = () => metaTraduite(metadata);

export default async function Scelle({ searchParams }: { searchParams: Promise<Params> }) {
  return <PageRayon rayon="scelle" p={await searchParams} />;
}
