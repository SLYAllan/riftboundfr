import type { Metadata } from "next";
import Image from "next/image";
import { exigerBoutique } from "@/lib/boutique-acces";
import { metaTraduite } from "@/lib/i18n-server";
import { AvisAcheteurs, EnteteBoutique } from "../vitrine";

const metadata: Metadata = {
  title: { absolute: "UwUTCG, le vendeur de la boutique - Riftbound France" },
  description: "Qui tient la boutique de Riftbound France : UwUTCG, ses ventes sur Cardmarket, eBay et Vinted, et les avis de ses acheteurs.",
  alternates: { canonical: "/boutique/uwutcg" },
};
export const generateMetadata = () => metaTraduite(metadata);

export default async function PageUwutcg() {
  await exigerBoutique();
  return (
    <div className="mx-auto max-w-5xl px-4 pb-16 pt-10 sm:px-6">
      <EnteteBoutique
        titre="UwUTCG"
        intro="La boutique de Riftbound France est tenue par UwUTCG."
        fil={[{ name: "Boutique", href: "/boutique" }, { name: "UwUTCG", href: "/boutique/uwutcg" }]}
      />
      <div className="mt-8 flex flex-col gap-8 sm:flex-row sm:items-start">
        <Image src="/img/boutique/uwutcg.webp" alt="Logo UwUTCG" width={200} height={182} className="shrink-0" />
        <div className="max-w-2xl space-y-4 text-ink-secondary">
          <p>
            UwUTCG vend des cartes à collectionner : inscrit sur Cardmarket depuis 2018, puis sur eBay et Vinted. Des cartes
            Pokémon importées du Japon, et maintenant Riftbound.
          </p>
          <p>Chaque carte est vérifiée à la main et part de France, sous sleeve et toploader.</p>
        </div>
      </div>
      <h2 className="mb-5 mt-12">Ce qu&apos;en disent ses acheteurs</h2>
      <AvisAcheteurs />
    </div>
  );
}
