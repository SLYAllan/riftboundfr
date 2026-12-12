import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/breadcrumbs";
import Link from "@/components/lien";
import { metaTraduite } from "@/lib/i18n-server";
import { safeQuery } from "@/lib/prisma";
import { BLANC_IMPRESSION, delaiExpedition } from "@/lib/boutique";
import { exigerBoutique } from "@/lib/boutique-acces";
import { reglages } from "@/lib/boutique-serveur";
import { vendeurObligatoire } from "@/lib/vendeur";
import { FormulaireContact } from "./formulaire";

const metadata: Metadata = {
  title: { absolute: "Service client - Boutique Riftbound France" },
  description: "Une question sur une commande, une carte ou un envoi ? Les réponses aux questions courantes et le formulaire pour nous écrire.",
  alternates: { canonical: "/service-client" },
};
export const generateMetadata = () => metaTraduite(metadata);

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://riftboundfrance.fr";
const h2 = "mt-10 text-xl font-bold text-ink";
const h3 = "mt-6 font-semibold text-ink";
const p = "mt-2 max-w-3xl leading-relaxed text-ink-secondary";
const lien = "text-arcane underline";

// Venu de « Acheter un deck » : le sujet et l'adresse du deck sont déjà écrits. Seule une
// adresse de deck du site passe, pour ne pas laisser un lien écrire n'importe quoi dans le formulaire.
function demandeDeck(deck: string | undefined) {
  if (!deck || !/^\/(decks|d)\/[A-Za-z0-9_-]+$/.test(deck)) return undefined;
  return { sujet: "Un deck monté sur mesure", message: `Bonjour, je voudrais recevoir ce deck monté : ${SITE}${deck}\n` };
}

export default async function ServiceClient({ searchParams }: { searchParams: Promise<{ deck?: string }> }) {
  await exigerBoutique();
  const { deck } = await searchParams;
  const v = vendeurObligatoire();
  const r = await safeQuery(() => reglages(), null, "réglages boutique");
  const delai = delaiExpedition(r?.shippingDelay);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <Breadcrumbs items={[{ name: "Service client", href: "/service-client" }]} />
      <h1 className="mt-4 text-[clamp(40px,5vw,64px)] font-black leading-[0.95] tracking-[-0.02em] text-ink">Service client</h1>
      <p className={p}>
        Une question sur une commande, une carte ou un envoi ? Écris-nous avec ce formulaire, ou à{" "}
        <a href={`mailto:${v.email}`} className={lien}>{v.email}</a>. Avec ton numéro de commande, la réponse va plus vite.
      </p>
      <FormulaireContact initial={demandeDeck(deck)} />

      <h2 className={h2}>Questions courantes</h2>

      <h3 className={h3}>Où en est ma commande ?</h3>
      <p className={p}>
        La page <Link href="/boutique/commande" className={lien}>Suivre une commande</Link> te le dit, avec ton numéro de
        commande et ton adresse mail. Le numéro de suivi La Poste t&apos;arrive par mail quand le colis part.
      </p>

      <h3 className={h3}>Quand vais-je recevoir mon colis, et combien coûte l&apos;envoi ?</h3>
      <p className={p}>
        La commande part {delai} après le paiement, puis compte le temps de La Poste. Les prix et les délais sont sur la
        page <Link href="/livraison" className={lien}>Livraison</Link> ; le montant exact s&apos;affiche avant de payer.
      </p>

      <h3 className={h3}>Comment est noté l&apos;état d&apos;une carte ?</h3>
      <p className={p}>
        Sur l&apos;échelle de Cardmarket, de Mint à Played, et chaque carte est vérifiée à la main avant l&apos;envoi. Le{" "}
        <Link href="/boutique/etats" className={lien}>guide des états</Link> dit ce que veut dire chaque note.
      </p>

      <h3 className={h3}>Ma carte anglaise a du blanc sur les bords</h3>
      <p className={p}>{BLANC_IMPRESSION}</p>

      <h3 className={h3}>Je veux renvoyer un article</h3>
      <p className={p}>
        Tu as 14 jours à compter de la réception pour te rétracter, sans te justifier, depuis la page{" "}
        <Link href="/boutique/retractation" className={lien}>Renoncer au contrat</Link>. Les frais de retour sont à ta charge,
        et un produit scellé ouvert n’est pas remboursé. Le détail est dans les{" "}
        <Link href="/cgv" className={lien}>conditions de vente</Link>.
      </p>

      <h3 className={h3}>Mon colis est abîmé ou n&apos;arrive pas</h3>
      <p className={p}>
        Écris-nous dans les 48 heures avec des photos du colis, de l&apos;étiquette et du contenu. Un article abîmé nous
        revient d&apos;abord, à nos frais : nous le remplaçons ou te remboursons, frais de port compris, une fois
        l&apos;article vérifié. Pour un colis perdu, nous ouvrons une enquête auprès de La Poste. Voir la page <Link href="/livraison" className={lien}>Livraison</Link>.
      </p>

      <h3 className={h3}>Le paiement est-il sûr ?</h3>
      <p className={p}>
        Le paiement passe par Stripe, sur sa propre page : ton numéro de carte n&apos;arrive jamais jusqu&apos;à nous.
      </p>
    </div>
  );
}
