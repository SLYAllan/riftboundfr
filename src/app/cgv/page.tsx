import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { IdentiteVendeur } from "@/components/identite-vendeur";
import { TexteBalise } from "@/components/texte-balise";
import { cgvDuJour, reglages } from "@/lib/boutique-serveur";
import { metaTraduite } from "@/lib/i18n-server";
import { safeQuery } from "@/lib/prisma";
import type { VendeurComplet } from "@/lib/vendeur";
import type { BlocCgv } from "@/lib/cgv";
import { exigerBoutique } from "@/lib/boutique-acces";

const metadata: Metadata = {
  title: { absolute: "Conditions générales de vente - Riftbound France" },
  description: "Conditions générales de vente de la boutique UwUTCG sur Riftbound France : commande, paiement, livraison, rétractation, garanties.",
  alternates: { canonical: "/cgv" },
};
export const generateMetadata = () => metaTraduite(metadata);

const h2 = "mt-10 text-xl font-bold text-ink";
const h3 = "mt-6 font-semibold text-ink";
const p = "mt-3 text-ink-secondary leading-relaxed";
const ul = "mt-3 list-disc space-y-2 pl-5 text-ink-secondary leading-relaxed";

const CLASSES_ENCADRE = {
  alerte: "mt-4 rounded-xl border-2 border-corail bg-surface p-5",
  loi: "mt-4 space-y-3 rounded-xl border border-hairline-field bg-surface p-5 text-sm leading-relaxed text-ink-secondary",
  annexe: "mt-4 space-y-3 rounded-xl border border-hairline bg-surface p-5 text-sm text-ink-secondary",
} as const;

function Bloc({ b, v }: { b: BlocCgv; v: VendeurComplet }) {
  switch (b.genre) {
    case "titre": return <h2 className={h2}><TexteBalise s={b.texte} /></h2>;
    case "sous-titre": return <h3 className={h3}><TexteBalise s={b.texte} /></h3>;
    case "texte": return <p className={p}><TexteBalise s={b.texte} /></p>;
    case "liste": return <ul className={ul}>{b.items.map((i) => <li key={i}><TexteBalise s={i} /></li>)}</ul>;
    case "identite": return <IdentiteVendeur v={v} />;
    case "encadre":
      return b.ton === "alerte" ? (
        <div className={CLASSES_ENCADRE.alerte}>
          {b.titre && <p className="font-semibold text-ink">{b.titre}</p>}
          {b.paragraphes.map((t) => <p key={t} className="mt-2 text-ink-secondary leading-relaxed"><TexteBalise s={t} /></p>)}
        </div>
      ) : (
        <div className={CLASSES_ENCADRE[b.ton]}>
          {b.paragraphes.map((t) => <p key={t}><TexteBalise s={t} /></p>)}
        </div>
      );
  }
}

export default async function Cgv() {
  const r = await safeQuery(() => reglages(), null, "réglages boutique");
  // Après une première vente, les CGV restent en ligne même boutique refermée : les mails
  // de commande et la page de rétractation y renvoient. Avant, elles se cachent avec elle,
  // comme l'identité du vendeur qu'elles portent (choix d'Allan, 7 décembre 2026).
  if (!r || r.invoiceCounter === 0) await exigerBoutique();
  const { v, blocs } = cgvDuJour(r);
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <Breadcrumbs items={[{ name: "CGV", href: "/cgv" }]} />
      <h1 className="mt-4 text-[clamp(40px,5vw,64px)] font-black leading-[0.95] tracking-[-0.02em] text-ink">Conditions générales de vente</h1>
      {blocs.map((b, i) => <Bloc key={i} b={b} v={v} />)}
    </div>
  );
}
