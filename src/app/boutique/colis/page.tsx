import type { Metadata } from "next";
import Link from "@/components/lien";
import { BoutonLien } from "@/components/bouton";
import { exigerBoutique } from "@/lib/boutique-acces";
import { metaTraduite } from "@/lib/i18n-server";
import { EnteteBoutique } from "../vitrine";

// La page où mène le QR code du carton glissé dans les colis (chantier 6, décembre 2026).
// Le QR code porte utm_source=carton : la visite, puis la commande si elle suit, sont
// rangées sous « carton » dans /admin/boutique/stats, pour les visiteurs qui acceptent le
// bandeau. Le code imprimé sur le carton se compte, lui, dans tous les cas.
// Hors de l'index : elle ne sert qu'à qui a reçu un colis.
const metadata: Metadata = {
  title: { absolute: "Merci pour ta commande - Boutique Riftbound France" },
  description: "Ce qui t'attend sur Riftbound France après ta commande chez UwUTCG.",
  robots: { index: false, follow: true },
};
export const generateMetadata = () => metaTraduite(metadata);

const h2 = "mt-10 text-xl font-bold text-ink";
const p = "mt-3 max-w-2xl leading-relaxed text-ink-secondary";

export default async function Colis() {
  await exigerBoutique();
  return (
    <div className="mx-auto max-w-5xl px-4 pb-16 pt-10 sm:px-6">
      <EnteteBoutique
        titre="Merci pour ta commande"
        intro="Tu as reçu ton colis UwUTCG, la boutique de Riftbound France."
        fil={[{ name: "Boutique", href: "/boutique" }, { name: "Merci", href: "/boutique/colis" }]}
      />

      <h2 className={h2}>Ton code pour la prochaine commande</h2>
      <p className={p}>
        Il est imprimé sur la carte du colis. Saisis-le dans le panier, avant de payer : la réduction s&apos;affiche
        tout de suite.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <BoutonLien href="/boutique" variante="achat">Voir la boutique</BoutonLien>
        <BoutonLien href="/boutique/precommandes" variante="contour">Les précommandes</BoutonLien>
      </div>

      <h2 className={h2}>Monter ton prochain deck</h2>
      <p className={p}>
        La tier list dit ce qui gagne en ce moment, les fiches Légende disent comment le jouer, et chaque deck de
        tournoi s&apos;achète carte par carte.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <BoutonLien href="/tier-list">La tier list</BoutonLien>
        <BoutonLien href="/guides/decks-pas-chers" variante="contour">Les decks pas chers</BoutonLien>
        <BoutonLien href="/guides/debuter" variante="neutre">Débuter</BoutonLien>
      </div>

      <h2 className={h2}>Un souci avec ta commande ?</h2>
      <p className={p}>
        Écris-nous depuis le <Link href="/service-client" className="text-arcane underline">service client</Link>, avec
        ton numéro de commande. Tu peux aussi <Link href="/boutique/commande" className="text-arcane underline">suivre ta
        commande</Link>.
      </p>

      <h2 className={h2}>Suivre Riftbound France</h2>
      <p className={p}>
        Les tournois, les decks qui gagnent et les nouveautés de la boutique :{" "}
        <a href="https://x.com/FRRiftbound" className="text-arcane underline" rel="noopener">@FRRiftbound sur X</a>.
      </p>
    </div>
  );
}
