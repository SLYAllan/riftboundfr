import type { Metadata } from "next";
import { exigerBoutique } from "@/lib/boutique-acces";
import { metaTraduite } from "@/lib/i18n-server";
import { BLANC_IMPRESSION, ETATS, NOM_ETAT } from "@/lib/boutique";
import { EnteteBoutique } from "../vitrine";

const metadata: Metadata = {
  title: { absolute: "Guide des états des cartes (Mint, Near Mint…) - Boutique Riftbound France" },
  description: "Les six états d'une carte selon l'échelle Cardmarket, de Mint à Played : ce que chacun veut dire avant d'acheter.",
  alternates: { canonical: "/boutique/etats" },
};
export const generateMetadata = () => metaTraduite(metadata);

// L'échelle de Cardmarket, connue des acheteurs européens. Une phrase par état ; les
// photos d'exemple restent à fournir (une par état, prises sur de vraies cartes).
const DESCRIPTION: Record<(typeof ETATS)[number], string> = {
  MT: "Comme sortie du booster : aucun défaut visible, même de près.",
  NM: "Presque parfaite : au plus une trace minuscule, invisible à distance normale.",
  EX: "Légère usure : coins ou bords un peu blanchis, quelques fines rayures.",
  GD: "Usure nette : bords et coins marqués, rayures visibles, mais aucun pli.",
  LP: "Bien jouée : usure forte, rayures nombreuses, un pli léger possible.",
  PL: "Très jouée : plis, marques ou déformation. Elle reste jouable sous sleeve opaque.",
};

export default async function Etats() {
  await exigerBoutique();
  return (
    <div className="mx-auto max-w-5xl px-4 pb-16 pt-10 sm:px-6">
      <EnteteBoutique
        titre="Guide des états"
        intro="La boutique note l'état de chaque carte sur l'échelle de Cardmarket. Chaque exemplaire est vérifié à la main avant l'envoi."
        fil={[{ name: "Boutique", href: "/boutique" }, { name: "Guide des états", href: "/boutique/etats" }]}
      />
      <dl className="mt-8 divide-y divide-hairline border border-hairline bg-surface">
        {ETATS.map((e) => (
          <div key={e} id={e} className="grid scroll-mt-24 gap-1 p-5 sm:grid-cols-[180px_1fr]">
            <dt className="font-semibold text-ink">
              <span className="mr-2 inline-flex h-7 items-center bg-surface-overlay px-2 text-sm">{e}</span>
              {NOM_ETAT[e]}
            </dt>
            <dd className="text-ink-secondary">{DESCRIPTION[e]}</dd>
          </div>
        ))}
      </dl>
      <section id="impression" className="mt-8 scroll-mt-24">
        <h2 className="text-xl font-bold text-ink">Cartes anglaises : le blanc d&apos;impression</h2>
        <p className="mt-2 max-w-3xl leading-relaxed text-ink-secondary">{BLANC_IMPRESSION}</p>
      </section>
    </div>
  );
}
