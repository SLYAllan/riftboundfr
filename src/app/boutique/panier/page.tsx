import type { Metadata } from "next";
import { exigerBoutique } from "@/lib/boutique-acces";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { metaTraduite } from "@/lib/i18n-server";
import { Panier } from "./panier";

const metadata: Metadata = {
  title: { absolute: "Panier - Boutique Riftbound France" },
  robots: { index: false },
};
export const generateMetadata = () => metaTraduite(metadata);

export default async function PagePanier() {
  await exigerBoutique();
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <Breadcrumbs items={[{ name: "Boutique", href: "/boutique" }, { name: "Panier", href: "/boutique/panier" }]} />
      <h1 className="mt-4 text-3xl font-bold text-ink">Panier</h1>
      <Panier />
    </div>
  );
}
