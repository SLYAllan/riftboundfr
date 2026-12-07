import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { IdentiteVendeur } from "@/components/identite-vendeur";
import Link from "@/components/lien";
import { metaTraduite } from "@/lib/i18n-server";
import { boutiqueVisiblePourMoi } from "@/lib/boutique-acces";
import { NOM_COMMERCIAL, vendeurObligatoire } from "@/lib/vendeur";

const metadata: Metadata = {
  title: { absolute: "Mentions légales - Riftbound France" },
  description: "Éditeur, directeur de la publication, hébergeur et boutique de Riftbound France.",
  alternates: { canonical: "/mentions-legales" },
};
export const generateMetadata = () => metaTraduite(metadata);

const h2 = "mt-10 text-xl font-bold text-ink";
const p = "mt-3 text-ink-secondary leading-relaxed";
const lien = "text-arcane underline";

// Visible même boutique fermée (accord d'Allan, 7 décembre 2026) : le site touche déjà des
// commissions d'affiliation, il doit ses mentions légales à tous. Seul le paragraphe de la
// boutique attend son ouverture, ses liens mèneraient à des pages introuvables.
export default async function MentionsLegales() {
  const v = vendeurObligatoire();
  const boutique = await boutiqueVisiblePourMoi("/boutique");
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <Breadcrumbs items={[{ name: "Mentions légales", href: "/mentions-legales" }]} />
      <h1 className="mt-4 text-[clamp(40px,5vw,64px)] font-black leading-[0.95] tracking-[-0.02em] text-ink">Mentions légales</h1>

      <h2 className={h2}>Éditeur du site</h2>
      <p className={p}>Riftbound France est édité par :</p>
      <IdentiteVendeur v={v} />
      <p className={p}>
        Directeur de la publication : {v.nom}. Contact du site :{" "}
        <a href="mailto:contact@riftboundfrance.fr" className={lien}>contact@riftboundfrance.fr</a>.
      </p>

      <h2 className={h2}>Hébergeur</h2>
      <p className={p}>
        Hetzner Online GmbH, Industriestr. 25, 91710 Gunzenhausen, Allemagne. Téléphone : +49 9831 505-0. Site :
        hetzner.com.
      </p>

      {boutique && (
        <>
          <h2 className={h2}>Boutique</h2>
          <p className={p}>
            L’éditeur du site vend lui-même les articles de la <Link href="/boutique" className={lien}>boutique</Link>, sous le
            nom {NOM_COMMERCIAL}. Voir les <Link href="/cgv" className={lien}>conditions générales de vente</Link> et la page{" "}
            <Link href="/livraison" className={lien}>Livraison</Link>.
          </p>
        </>
      )}

      <h2 className={h2}>Liens affiliés</h2>
      <p className={p}>
        Certains liens vers CardNexus sont affiliés : Riftbound France touche une commission sur les achats faits après un
        clic, sans surcoût pour l’acheteur.
      </p>

      <h2 className={h2}>Propriété intellectuelle</h2>
      <p className={p}>
        Site non approuvé par Riot Games. Riot Games et toutes les propriétés associées sont des marques de Riot Games, Inc.
      </p>
    </div>
  );
}
