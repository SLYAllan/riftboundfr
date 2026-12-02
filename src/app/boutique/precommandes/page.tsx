import type { Metadata } from "next";
import { metaTraduite } from "@/lib/i18n-server";
import { PageRayon, type Params } from "../vitrine";

const metadata: Metadata = {
  title: { absolute: "Précommandes Riftbound - Boutique Riftbound France" },
  description: "Précommande les prochaines extensions Riftbound : date de sortie, places restantes, expédition dès réception du stock.",
  alternates: { canonical: "/boutique/precommandes" },
};
export const generateMetadata = () => metaTraduite(metadata);

export default async function Precommandes({ searchParams }: { searchParams: Promise<Params> }) {
  return <PageRayon rayon="precommandes" p={await searchParams} />;
}
