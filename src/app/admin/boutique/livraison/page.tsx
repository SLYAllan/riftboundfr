export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { verifyAdmin } from "@/lib/auth";
import Link from "@/components/lien";
import { lireTarifs } from "@/lib/boutique";
import { reglages } from "@/lib/boutique-serveur";
import { boxtalActif } from "@/lib/boxtal";
import releve from "../../../../../data/tarifs-la-poste.json";
import { OngletsBoutique } from "../ui";
import { FormulaireLivraison, type GrilleLaPoste } from "./livraison";

export default async function Livraison() {
  await verifyAdmin();
  const r = await reglages();
  const { tarifs, rejets } = lireTarifs(r.shippingRates);
  // Un article sans poids rend le port incalculable : le paiement de son panier refuse.
  const sansPoids = await prisma.shopListing.findMany({
    where: {
      status: "AVAILABLE",
      weightGrams: null,
      ...(r.singleWeightGrams == null ? {} : { type: "SEALED" }),
    },
    select: { id: true, title: true },
    orderBy: { title: "asc" },
    take: 50,
  });
  // Une grille n'a pas toujours les deux années (Mondial Relay n'a publié que 2026) : on prend celles qui existent.
  const grilles: GrilleLaPoste[] = Object.entries(releve.grilles).flatMap(([cle, g]) =>
    (["2026", "2027"] as const).flatMap((annee) => {
      const lignes = (g as Record<string, unknown>)[annee] as [number, number][] | undefined;
      return lignes ? [{ cle: `${cle}-${annee}`, nom: `${g.nom} ${annee}`, detail: g.detail, lignes }] : [];
    }),
  );

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-ink" style={{ fontFamily: "var(--font-rubik)" }}>Livraison</h1>
      <OngletsBoutique actif="/admin/boutique/livraison" />
      {rejets > 0 && (
        <p role="alert" className="text-sm text-ink">
          <span className="mr-2 inline-block size-2 rounded-full bg-corail align-middle" aria-hidden="true" />
          {rejets} tarif(s) enregistré(s) illisible(s), écarté(s) au paiement. Enregistre de nouveau ce formulaire.
        </p>
      )}
      {r.allowedCountries.some((p) => p !== "FR") && (
        <p role="alert" className="max-w-3xl text-sm text-ink">
          <span className="mr-2 inline-block size-2 rounded-full bg-corail align-middle" aria-hidden="true" />
          Tu livres {r.allowedCountries.join(", ")}, mais Stripe fait payer le même port quel que soit le pays. Les grilles La Poste
          ci-dessous valent pour la France : un Colissimo de 500 g coûte 15,79 € vers l&apos;Union européenne en 2027, contre 7,99 € en
          France. Livre la France seule (onglet Réglages), ou monte tes prix pour couvrir l&apos;étranger.
        </p>
      )}
      {sansPoids.length > 0 && (
        <div className="space-y-1 text-sm text-ink">
          <p>
            <span className="mr-2 inline-block size-2 rounded-full bg-corail align-middle" aria-hidden="true" />
            {sansPoids.length >= 50 ? "50 articles en vente ou plus" : `${sansPoids.length} article(s) en vente`} sans poids : pour un panier qui en contient, les modes au poids ne sont pas proposés
            {r.singleWeightGrams == null ? " (remplis le poids d'une carte ci-dessous)" : ""}.
          </p>
          <ul className="list-disc pl-5 text-ink-secondary">
            {sansPoids.slice(0, 8).map((a) => (
              <li key={a.id}><Link href={`/admin/boutique/article/${a.id}`} className="underline">{a.title}</Link></li>
            ))}
          </ul>
        </div>
      )}
      <FormulaireLivraison
        initial={{ tarifs, poidsCarte: r.singleWeightGrams, seuilOffert: r.freeShippingThreshold }}
        grilles={grilles}
        releveLe={releve.releveLe}
        boxtal={boxtalActif()}
      />
    </div>
  );
}
