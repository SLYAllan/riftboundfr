import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/breadcrumbs";
import Link from "@/components/lien";
import { metaTraduite } from "@/lib/i18n-server";
import { aCompleter, vendeur } from "@/lib/vendeur";

// Brouillon à faire relire : chaque [À COMPLÉTER] attend une information
// qu'aucun fichier du dépôt ne donne. Rien de juridique n'a été inventé ici.
// L'identité du vendeur et le médiateur viennent de l'environnement (src/lib/vendeur.ts).
const metadata: Metadata = {
  title: { absolute: "Conditions générales de vente - Riftbound France" },
  description: "Conditions générales de vente de la boutique UwUTCG sur Riftbound France : commande, paiement, livraison, rétractation, garanties.",
  alternates: { canonical: "/cgv" },
};
export const generateMetadata = () => metaTraduite(metadata);

const h2 = "mt-10 text-xl font-bold text-ink";
const p = "mt-3 text-ink-secondary leading-relaxed";

export default function Cgv() {
  const v = vendeur();
  const adresse = v.adresse.length ? v.adresse.join(", ") : aCompleter("adresse");
  const email = v.email ?? aCompleter("adresse mail");
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <Breadcrumbs items={[{ name: "CGV", href: "/cgv" }]} />
      <h1 className="mt-4 text-3xl font-bold text-ink" style={{ fontFamily: "var(--font-rubik)" }}>Conditions générales de vente</h1>
      <p className={p}>En vigueur au [À COMPLÉTER : date].</p>

      <h2 className={h2}>1. Le vendeur</h2>
      <p className={p}>
        Les articles de la boutique sont vendus par {v.nom ?? "UwUTCG"}, micro-entreprise, SIRET {v.siret ?? aCompleter("SIRET")},
        dont le siège est au {adresse}. Contact : {email}. Riftbound France héberge la boutique ; il n&apos;est pas le
        vendeur.
      </p>

      <h2 className={h2}>2. Les articles</h2>
      <p className={p}>
        Produits scellés et cartes à l&apos;unité du jeu Riftbound. Pour chaque carte, la fiche indique l&apos;extension, la
        langue, l&apos;état (échelle Cardmarket : Mint, Near Mint, Excellent, Good, Light Played, Played) et la variante.
        [À COMPLÉTER : ce que garantit la photo, ce qu&apos;on fait si l&apos;état reçu diffère.]
      </p>

      <h2 className={h2}>3. Prix</h2>
      <p className={p}>
        Les prix sont en euros. TVA non applicable, art. 293 B du CGI. Les frais de port s&apos;ajoutent au prix et sont
        affichés avant le paiement.
      </p>

      <h2 className={h2}>4. Commande et paiement</h2>
      <p className={p}>
        La commande est ferme une fois le paiement accepté. Le paiement passe par Stripe (carte bancaire, Apple Pay,
        Google Pay et autres moyens proposés au moment de payer) ; aucune donnée bancaire ne transite par le site.
        Une confirmation et la facture partent par mail après le paiement.
      </p>

      <h2 className={h2}>5. Précommandes</h2>
      <p className={p}>
        Une précommande est payée en entier à la commande. La date de sortie affichée est celle annoncée par
        l&apos;éditeur. Si elle change, l&apos;acheteur est prévenu par mail et peut annuler sa précommande et être remboursé
        en entier depuis le lien du mail. Si le produit ne sort pas ou n&apos;est pas livré au vendeur, la précommande est
        annulée et remboursée. [À COMPLÉTER : délai d&apos;expédition après réception du stock, autres cas
        d&apos;annulation.]
      </p>

      <h2 className={h2}>6. Livraison</h2>
      <p className={p}>
        Les modes, délais et zones de livraison sont sur la page <Link href="/livraison" className="text-arcane underline">Livraison</Link>.
      </p>

      <h2 className={h2}>7. Droit de rétractation</h2>
      <p className={p}>
        Tu disposes de 14 jours à compter de la réception pour te rétracter, sans avoir à te justifier. [À COMPLÉTER :
        exceptions éventuelles (scellé ouvert, etc.), qui paie le retour, délai de remboursement, adresse de retour.]
        Pour te rétracter, écris au vendeur une déclaration claire, ou utilise le formulaire ci-dessous.
      </p>
      <div className="mt-4 rounded-xl border border-hairline bg-surface p-5 text-sm text-ink-secondary">
        <p className="font-semibold text-ink">Formulaire de rétractation</p>
        <p className="mt-2">(à remplir et renvoyer uniquement si tu souhaites te rétracter du contrat)</p>
        <p className="mt-2">À l&apos;attention de {v.nom ?? "UwUTCG"}, {adresse}, {email} :</p>
        <p className="mt-2">
          Je vous notifie par la présente ma rétractation du contrat portant sur la vente du bien ci-dessous :
        </p>
        <p className="mt-2">Commandé le / reçu le :</p>
        <p>Numéro de commande ou de facture :</p>
        <p>Nom :</p>
        <p>Adresse :</p>
        <p>Signature (uniquement en cas d&apos;envoi papier) :</p>
        <p>Date :</p>
      </div>

      <h2 className={h2}>8. Garanties légales</h2>
      <p className={p}>
        Les articles bénéficient de la garantie légale de conformité et de la garantie des vices cachés.
        [À COMPLÉTER : texte des garanties à faire relire.]
      </p>

      <h2 className={h2}>9. Médiation</h2>
      <p className={p}>
        En cas de litige, tu peux recourir gratuitement au médiateur de la consommation :{" "}
        {v.mediateur.length ? v.mediateur.join(", ") : aCompleter("nom, site et adresse du médiateur")}.
      </p>

      <h2 className={h2}>10. Données personnelles</h2>
      <p className={p}>
        Le nom, le mail et l&apos;adresse servent à traiter la commande, l&apos;expédier et tenir la comptabilité.
        [À COMPLÉTER : durée de conservation, droits d&apos;accès et de suppression, contact.]
      </p>
    </div>
  );
}
