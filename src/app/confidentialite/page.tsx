import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/breadcrumbs";
import Link from "@/components/lien";
import { metaTraduite } from "@/lib/i18n-server";
import { boutiqueVisiblePourMoi } from "@/lib/boutique-acces";
import { JOURS_GARDE_PANIER } from "@/lib/boutique";
import { ChangerChoixCookies } from "./changer-choix";

const metadata: Metadata = {
  title: { absolute: "Confidentialité et cookies - Riftbound France" },
  description: "Les données que Riftbound France garde, pourquoi, pour combien de temps, et comment les effacer.",
  alternates: { canonical: "/confidentialite" },
};
export const generateMetadata = () => metaTraduite(metadata);

const h2 = "mt-10 text-xl font-bold text-ink";
const p = "mt-3 max-w-3xl leading-relaxed text-ink-secondary";
const ul = "mt-3 max-w-3xl list-disc space-y-2 pl-5 leading-relaxed text-ink-secondary";
const lien = "text-arcane underline";
const CONTACT = "contact@riftboundfrance.fr";

// Chaque phrase décrit ce que fait le code (5 décembre 2026) : analytics.tsx pour la
// mesure d'audience, lib/panier.ts et api/boutique/panier/suivi pour le panier (8 décembre),
// lib/mesure-boutique.ts, ga-serveur.ts et boutique-stats-serveur.ts pour la mesure des ventes
// (20 décembre),
// api/auth/discord pour le compte, api/auth/profile pour l'effacement.
// Un changement de ces fichiers oblige à relire cette page.
export default async function Confidentialite() {
  const boutique = await boutiqueVisiblePourMoi();
  const mail = <a href={`mailto:${CONTACT}`} className={lien}>{CONTACT}</a>;
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <Breadcrumbs items={[{ name: "Confidentialité", href: "/confidentialite" }]} />
      <h1 className="mt-4 text-[clamp(40px,5vw,64px)] font-black leading-[0.95] tracking-[-0.02em] text-ink">Confidentialité et cookies</h1>
      <p className={p}>
        Tu peux lire tout le site sans compte et sans rien nous donner. Cette page dit ce que nous gardons quand tu vas plus
        loin, et comment l&apos;effacer. Pour toute question : {mail}.
      </p>

      <h2 className={h2}>Mesure d&apos;audience</h2>
      <p className={p}>
        Si tu l&apos;acceptes dans le bandeau, Google Analytics compte les visites et les clics (par exemple sur un lien
        d&apos;achat) pour savoir quelles pages servent. Le contenu de ton panier de la boutique (les articles et leur
        nombre) est aussi gardé sur notre serveur, sous un numéro tiré au hasard, sans ton nom, pour savoir ce qui
        intéresse. Il est effacé quand tu vides ton panier, quand tu paies, quand tu retires ton accord, et au plus tard{" "}
        {JOURS_GARDE_PANIER} jours après ton dernier changement. Si tu refuses, rien n&apos;est chargé ni envoyé. Ton choix
        reste sur ton appareil ; tu peux le changer ici :
      </p>
      {boutique && (
        <p className={p}>
          Avec ton accord toujours, nous notons d&apos;où tu arrives (un moteur de recherche, un réseau social, un lien de
          campagne, et la première page vue) et, si tu commandes, nous l&apos;écrivons sur ta commande, pour savoir quels
          liens amènent des achats. Google Analytics reçoit les articles que tu regardes et que tu mets au panier, puis,
          envoyés par notre serveur après le paiement, les articles et le montant de ta commande : jamais ton nom, ton mail
          ni ton adresse, et nous lui demandons de ne pas s&apos;en servir pour la publicité. Sans ton accord, rien de tout
          ça. Les recherches de la boutique qui ne trouvent rien sont comptées dans tous les cas, mais seulement le texte
          cherché, rien sur toi.
        </p>
      )}
      <div className="mt-4"><ChangerChoixCookies /></div>

      <h2 className={h2}>Ton compte</h2>
      <p className={p}>
        La connexion passe par Discord, qui nous donne ton identifiant, ton nom et ton avatar, rien d&apos;autre. S&apos;y
        ajoute ce que tu choisis de faire sur le site : ton identifiant Riot si tu le renseignes, tes decks, tes
        commentaires, ta collection, les réglages et les images de ton overlay.
      </p>
      <p className={p}>
        Tu peux supprimer ton compte depuis ton <Link href="/profil" className={lien}>profil</Link>. Ton compte, tes
        commentaires (et les réponses qu&apos;ils ont reçues), ta collection et ton overlay sont alors effacés ; tes decks
        publics restent, signés « Anonyme ».
      </p>

      <h2 className={h2}>Ce qui reste sur ton appareil</h2>
      <ul className={ul}>
        <li>Un cookie de connexion, si tu te connectes : 30 jours.</li>
        <li>Ton choix sur la mesure d&apos;audience, tes brouillons du deckbuilder{boutique ? " et ton panier (avec son numéro, si tu as accepté la mesure d’audience)" : ""}, gardés par ton navigateur.</li>
        {boutique && <li>D&apos;où tu es arrivé, si tu as accepté la mesure d&apos;audience : le temps de l&apos;onglet, effacé à sa fermeture ou si tu retires ton accord.</li>}
      </ul>

      {boutique && (
        <>
          <h2 className={h2}>Tes commandes</h2>
          <p className={p}>
            Ce que la boutique garde de tes commandes, et pour combien de temps, est dans les{" "}
            <Link href="/cgv" className={lien}>conditions de vente</Link>, section 12.
          </p>
        </>
      )}

      <h2 className={h2}>Hébergement</h2>
      <p className={p}>Le site et ses données sont hébergés par Hetzner.</p>

      <h2 className={h2}>Tes droits</h2>
      <p className={p}>
        Tu peux demander à consulter, corriger, effacer ou recevoir tes données, ou à en limiter l&apos;usage, et tu peux
        t&apos;y opposer, en écrivant à {mail}. Tu peux aussi saisir la CNIL (cnil.fr).
      </p>
    </div>
  );
}
