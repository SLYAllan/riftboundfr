import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/breadcrumbs";
import Link from "@/components/lien";
import { metaTraduite } from "@/lib/i18n-server";
import { aCompleter, vendeur } from "@/lib/vendeur";

// Brouillon à faire relire. Le site n'avait pas de page de mentions légales.
const metadata: Metadata = {
  title: { absolute: "Mentions légales - Riftbound France" },
  description: "Éditeur, hébergeur et vendeur de Riftbound France.",
  alternates: { canonical: "/mentions-legales" },
};
export const generateMetadata = () => metaTraduite(metadata);

const h2 = "mt-10 text-xl font-bold text-ink";
const p = "mt-3 text-ink-secondary leading-relaxed";

export default function MentionsLegales() {
  const v = vendeur();
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <Breadcrumbs items={[{ name: "Mentions légales", href: "/mentions-legales" }]} />
      <h1 className="mt-4 text-3xl font-bold text-ink" style={{ fontFamily: "var(--font-rubik)" }}>Mentions légales</h1>

      <h2 className={h2}>Éditeur du site</h2>
      <p className={p}>
        Riftbound France, site édité par [À COMPLÉTER : nom ou raison sociale, statut, adresse, SIRET le cas échéant].
        Directeur de la publication : [À COMPLÉTER]. Contact : contact@riftboundfrance.fr.
      </p>

      <h2 className={h2}>Hébergeur</h2>
      <p className={p}>
        Hetzner Online GmbH, Industriestr. 25, 91710 Gunzenhausen, Allemagne. Site : hetzner.com.
      </p>

      <h2 className={h2}>Vendeur de la boutique</h2>
      <p className={p}>
        Les articles de la <Link href="/boutique" className="text-arcane underline">boutique</Link> sont vendus par{" "}
        {v.nom ?? "UwUTCG"}, micro-entreprise, SIRET {v.siret ?? aCompleter("SIRET")},{" "}
        {v.adresse.length ? v.adresse.join(", ") : aCompleter("adresse")}. TVA non applicable, art. 293 B du CGI.
        Conditions de vente : <Link href="/cgv" className="text-arcane underline">CGV</Link>.
      </p>

      <h2 className={h2}>Liens affiliés</h2>
      <p className={p}>
        Certains liens vers CardNexus sont affiliés : Riftbound France touche une commission sur les achats faits après
        un clic, sans surcoût pour l&apos;acheteur.
      </p>

      <h2 className={h2}>Propriété intellectuelle</h2>
      <p className={p}>
        Site non approuvé par Riot Games. Riot Games et toutes les propriétés associées sont des marques de Riot
        Games, Inc.
      </p>
    </div>
  );
}
