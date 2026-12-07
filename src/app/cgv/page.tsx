import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { IdentiteVendeur } from "@/components/identite-vendeur";
import Link from "@/components/lien";
import { delaiExpedition, lireTarifs, phraseRelais } from "@/lib/boutique";
import { boxtalActif } from "@/lib/boxtal";
import { reglages } from "@/lib/boutique-serveur";
import { metaTraduite } from "@/lib/i18n-server";
import { safeQuery } from "@/lib/prisma";
import { aCompleter, NOM_COMMERCIAL, vendeurObligatoire } from "@/lib/vendeur";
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
const lien = "text-arcane underline";

// Encadré imposé par l'annexe à l'article D. 211-2 du code de la consommation (relevé
// sur Légifrance le 3 décembre 2026) : ses mots ne se retouchent pas.
const GARANTIES = [
  "Le consommateur dispose d’un délai de deux ans à compter de la délivrance du bien pour obtenir la mise en œuvre de la garantie légale de conformité en cas d’apparition d’un défaut de conformité. Durant ce délai, le consommateur n’est tenu d’établir que l’existence du défaut de conformité et non la date d’apparition de celui-ci.",
  "Lorsque le contrat de vente du bien prévoit la fourniture d’un contenu numérique ou d’un service numérique de manière continue pendant une durée supérieure à deux ans, la garantie légale est applicable à ce contenu numérique ou ce service numérique tout au long de la période de fourniture prévue. Durant ce délai, le consommateur n’est tenu d’établir que l’existence du défaut de conformité affectant le contenu numérique ou le service numérique et non la date d’apparition de celui-ci.",
  "La garantie légale de conformité emporte obligation pour le professionnel, le cas échéant, de fournir toutes les mises à jour nécessaires au maintien de la conformité du bien.",
  "La garantie légale de conformité donne au consommateur droit à la réparation ou au remplacement du bien dans un délai de trente jours suivant sa demande, sans frais et sans inconvénient majeur pour lui.",
  "Si le bien est réparé dans le cadre de la garantie légale de conformité, le consommateur bénéficie d’une extension de six mois de la garantie initiale.",
  "Si le consommateur demande la réparation du bien, mais que le vendeur impose le remplacement, la garantie légale de conformité est renouvelée pour une période de deux ans à compter de la date de remplacement du bien.",
  "Le consommateur peut obtenir une réduction du prix d’achat en conservant le bien ou mettre fin au contrat en se faisant rembourser intégralement contre restitution du bien, si : 1° Le professionnel refuse de réparer ou de remplacer le bien ; 2° La réparation ou le remplacement du bien intervient après un délai de trente jours ; 3° La réparation ou le remplacement du bien occasionne un inconvénient majeur pour le consommateur, notamment lorsque le consommateur supporte définitivement les frais de reprise ou d’enlèvement du bien non conforme, ou s’il supporte les frais d’installation du bien réparé ou de remplacement ; 4° La non-conformité du bien persiste en dépit de la tentative de mise en conformité du vendeur restée infructueuse.",
  "Le consommateur a également droit à une réduction du prix du bien ou à la résolution du contrat lorsque le défaut de conformité est si grave qu’il justifie que la réduction du prix ou la résolution du contrat soit immédiate. Le consommateur n’est alors pas tenu de demander la réparation ou le remplacement du bien au préalable.",
  "Le consommateur n’a pas droit à la résolution de la vente si le défaut de conformité est mineur.",
  "Toute période d’immobilisation du bien en vue de sa réparation ou de son remplacement suspend la garantie qui restait à courir jusqu’à la délivrance du bien remis en état.",
  "Les droits mentionnés ci-dessus résultent de l’application des articles L. 217-1 à L. 217-32 du code de la consommation.",
  "Le vendeur qui fait obstacle de mauvaise foi à la mise en œuvre de la garantie légale de conformité encourt une amende civile d’un montant maximal de 300 000 euros, qui peut être porté jusqu’à 10 % du chiffre d’affaires moyen annuel (article L. 241-5 du code de la consommation).",
  "Le consommateur bénéficie également de la garantie légale des vices cachés en application des articles 1641 à 1649 du code civil, pendant une durée de deux ans à compter de la découverte du défaut. Cette garantie donne droit à une réduction de prix si le bien est conservé ou à un remboursement intégral contre restitution du bien.",
];

export default async function Cgv() {
  await exigerBoutique();
  const v = vendeurObligatoire();
  const r = await safeQuery(() => reglages(), null, "réglages boutique");
  const delai = delaiExpedition(r?.shippingDelay);
  const adresse = v.adresse.join(", ");
  const mail = <a href={`mailto:${v.email}`} className={lien}>{v.email}</a>;
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <Breadcrumbs items={[{ name: "CGV", href: "/cgv" }]} />
      <h1 className="mt-4 text-[clamp(40px,5vw,64px)] font-black leading-[0.95] tracking-[-0.02em] text-ink">Conditions générales de vente</h1>
      <p className={p}>Version du 3 décembre 2026.</p>

      <h2 className={h2}>1. Le vendeur</h2>
      <p className={p}>La boutique {NOM_COMMERCIAL}, sur Riftbound France, est tenue par :</p>
      <IdentiteVendeur v={v} />

      <h2 className={h2}>2. À quoi s’appliquent ces conditions</h2>
      <p className={p}>
        Elles s’appliquent aux ventes aux particuliers payées sur la boutique. Tu les acceptes au moment de payer, et la
        version qui vaut est celle en ligne le jour de ta commande. Les articles qui renvoient vers CardNexus ou
        Cardmarket s’achètent sur ces sites, à leurs conditions. Pour commander, tu dois être majeur ou avoir l’accord
        d’un parent.
      </p>

      <h2 className={h2}>3. Les articles</h2>
      <p className={p}>
        La boutique vend des produits scellés et des cartes à l’unité du jeu Riftbound. Pour chaque carte, la fiche
        indique l’extension, la langue, la variante et l’état, noté sur l’échelle de Cardmarket : voir le{" "}
        <Link href="/boutique/etats" className={lien}>guide des états</Link>.
      </p>
      <p className={p}>
        Quand la fiche montre des photos de l’exemplaire vendu, c’est la carte que tu recevras. Sinon, l’image sert à
        reconnaître la carte, et son état est celui écrit sur la fiche. Si, en préparant ta commande, le vendeur voit
        qu’une carte ne correspond pas à sa fiche, il t’écrit avant l’envoi : tu peux la refuser et être remboursé.
      </p>
      <p className={p}>
        Le contenu d’un booster ou d’un display est tiré au hasard à la fabrication : aucune carte, aucune rareté et
        aucune valeur de revente ne sont promises.
      </p>

      <h2 className={h2}>4. Prix</h2>
      <p className={p}>
        Les prix sont en euros. TVA non applicable, art. 293 B du CGI. Les frais de port s’ajoutent au prix et sont
        affichés avant le paiement. Le prix dû est celui affiché quand tu commandes.
      </p>
      <p className={p}>
        Un code de réduction se saisit dans le panier, un seul par commande. Il s’applique aux articles, pas à la
        livraison, dans ses conditions : date de fin, nombre d’utilisations, montant minimum. Le code de fidélité, envoyé
        par mail quand une commande part, vaut une fois pour une commande suivante, jusqu’à la date qu’il indique. Il ne
        se rembourse pas en argent, et il est annulé si la commande qui l’a fait gagner est remboursée, même en partie.
      </p>

      <h2 className={h2}>5. Commande et paiement</h2>
      <p className={p}>
        Les articles du panier sont réservés pendant le paiement. La commande est ferme une fois le paiement accepté. Le
        paiement passe par Stripe (carte bancaire, Apple Pay, Google Pay et autres moyens proposés au moment de payer) :
        aucune donnée bancaire ne passe par le site. Une confirmation et la facture partent ensuite par mail. Si un article
        payé n’est finalement plus disponible, le vendeur te prévient et te le rembourse.
      </p>

      <h2 className={h2}>6. Précommandes</h2>
      <p className={p}>
        Une précommande est payée en entier à la commande. La date de sortie affichée est celle annoncée par l’éditeur. Le
        colis est expédié {delai} après la réception du stock par le vendeur. Si la date de sortie change, tu es prévenu par
        mail et tu peux annuler depuis le lien de ce mail, avec remboursement en entier. Les précommandes sont servies
        dans l’ordre des paiements : si le vendeur reçoit moins de stock que prévu, les dernières attendent un réassort,
        tu es prévenu par mail et tu peux annuler à tout moment depuis le lien de ce mail, avec remboursement en entier. Si
        le produit ne sort pas, ou si aucun réassort n’arrive, ta précommande est annulée et remboursée en entier. Une
        offre de précommande (une réduction ou un cadeau dès un montant) peut s’appliquer : le panier en montre les
        conditions, et elle ne se cumule pas avec un code de réduction, la plus avantageuse des deux étant gardée. Le
        droit de rétractation de la section 9 vaut aussi pour les précommandes.
      </p>

      <h2 className={h2}>7. Expédition et livraison</h2>
      <p className={p}>
        La commande est expédiée {delai} après le paiement, par La Poste, en Lettre suivie ou en Colissimo{phraseRelais(r ? lireTarifs(r.shippingRates).tarifs : [], boxtalActif())}. Le numéro de
        suivi t’est envoyé par mail ; il fait foi de l’expédition. Les tarifs, les pays livrés et les délais
        d’acheminement sont sur la page <Link href="/livraison" className={lien}>Livraison</Link>.
      </p>
      <p className={p}>
        Si le délai n’est pas tenu, tu peux mettre le vendeur en demeure de livrer dans un délai supplémentaire
        raisonnable, puis annuler la commande s’il ne le fait pas (art. L. 216-6 du code de la consommation). Tu es alors
        remboursé en entier au plus tard 14 jours après.
      </p>

      <h2 className={h2}>8. Réception du colis</h2>
      <p className={p}>
        Le colis voyage aux risques du vendeur jusqu’à ce que toi, ou la personne que tu désignes, en preniez
        physiquement possession (art. L. 216-2 du code de la consommation).
      </p>
      <ul className={ul}>
        <li>À la remise, regarde l’état du colis. S’il est abîmé ou ouvert et qu’on te fait signer, écris des réserves précises.</li>
        <li>Vérifie le contenu, et le film ou le scellé des produits scellés, avant de les ouvrir. Filmer l’ouverture du colis aide à prouver un problème.</li>
        <li>Signale tout colis abîmé, article manquant, scellé rompu ou erreur dans les 48 heures à {mail}, avec des photos du colis, de l’étiquette et du contenu.</li>
      </ul>
      <p className={p}>
        Ces 48 heures permettent d’ouvrir à temps une réclamation auprès de La Poste. Les dépasser ne t’enlève aucun droit :
        la rétractation, les garanties légales et la responsabilité du vendeur pendant le transport restent entières.
      </p>

      <h2 className={h2}>9. Droit de rétractation</h2>
      <p className={p}>
        Tu as 14 jours à compter de la réception du colis (du dernier, si la commande arrive en plusieurs fois) pour te
        rétracter, sans avoir à te justifier.
      </p>
      <h3 className={h3}>Prévenir le vendeur</h3>
      <p className={p}>
        Avant la fin de ces 14 jours, utilise la fonction{" "}
        <Link href="/boutique/retractation" className={lien}>Renoncer au contrat ici</Link>, en lien au bas de chaque page,
        dans tes mails de commande et sur la page de suivi. Tu confirmes ta déclaration, et un accusé de réception avec son
        contenu, sa date et son heure part à l’adresse mail que tu indiques. Tu peux aussi envoyer une déclaration claire à{" "}
        {mail} ou par courrier à {adresse}, avec ou sans le formulaire en annexe. Refuser le colis ou le renvoyer sans un mot
        ne suffit pas.
      </p>
      <h3 className={h3}>Renvoyer les articles</h3>
      <p className={p}>
        Renvoie-les à {adresse}, au plus tard 14 jours après ta déclaration. Les frais de retour sont à ta charge. Protège
        les cartes comme à l’envoi, choisis un envoi suivi et garde la preuve de dépôt.
      </p>
      <div className="mt-4 rounded-xl border-2 border-corail bg-surface p-5">
        <p className="font-semibold text-ink">Produits scellés : ouvre-les seulement si tu les gardes</p>
        <p className="mt-2 text-ink-secondary leading-relaxed">
          Ouvrir un booster, un display, un deck ou un coffret, ou abîmer son film, son blister ou son scellé, va au-delà
          de la manipulation nécessaire pour connaître le produit. Tu gardes ton droit de rétractation, mais le
          remboursement est réduit de la perte de valeur, qui peut aller jusqu’à la totalité du prix (art. L. 221-23 du code
          de la consommation). Un produit ouvert ne se reprend donc pas au prix payé. La même règle vaut pour une carte à
          l’unité renvoyée dans un état moins bon qu’à la réception.
        </p>
      </div>
      <h3 className={h3}>Remboursement</h3>
      <p className={p}>
        Le vendeur te rembourse au plus tard 14 jours après avoir été informé de ta rétractation, frais de livraison
        compris, sur le moyen de paiement utilisé pour la commande. Si tu avais choisi une livraison plus chère que la moins
        chère proposée, la différence n’est pas remboursée. Le remboursement peut attendre que les articles soient revenus,
        ou que tu aies prouvé leur expédition, selon ce qui arrive en premier.
      </p>

      <h2 className={h2}>10. Garanties légales</h2>
      <p className={p}>Pour les mettre en œuvre, écris au vendeur à {mail}.</p>
      <div className="mt-4 space-y-3 rounded-xl border border-hairline-field bg-surface p-5 text-sm leading-relaxed text-ink-secondary">
        {GARANTIES.map((texte) => <p key={texte}>{texte}</p>)}
      </div>

      <h2 className={h2}>11. Réclamation et médiation</h2>
      <p className={p}>
        En cas de problème, écris d’abord au vendeur à {mail}. Si ta réclamation écrite n’aboutit pas, tu peux recourir
        gratuitement, dans l’année qui la suit, au médiateur de la consommation :{" "}
        {v.mediateur.length ? v.mediateur.join(", ") : aCompleter("nom, site et adresse du médiateur")}.
      </p>

      <h2 className={h2}>12. Données personnelles</h2>
      <p className={p}>
        Le vendeur est responsable des données de ta commande : nom, adresse mail, adresse de livraison, articles achetés et
        montants. Elles servent à encaisser, expédier, répondre à tes demandes et tenir la comptabilité. Elles vont à ceux
        qui en ont besoin pour cela : Stripe (paiement, avec un traitement possible hors de l’Union européenne), La Poste
        (livraison), Hetzner (hébergement) et le service qui envoie les mails.
      </p>
      <p className={p}>
        Les commandes et les factures sont gardées 10 ans, la durée imposée aux pièces comptables. L’adresse laissée pour
        être prévenu d’un retour en stock ne sert qu’à ce message. Ton panier reste enregistré sur ton appareil.
      </p>
      <p className={p}>
        Tu peux demander à consulter, corriger, effacer ou recevoir tes données, ou à en limiter l’usage, et tu peux t’y
        opposer, en écrivant à {mail}. Certaines doivent être gardées malgré une demande d’effacement, comme les factures.
        Tu peux aussi saisir la CNIL (cnil.fr).
      </p>

      <h2 className={h2}>13. Droit applicable</h2>
      <p className={p}>
        Ces conditions relèvent du droit français. Si tu habites un autre pays, tu gardes les protections que sa loi
        t’accorde et qu’un contrat ne peut pas écarter.
      </p>

      <h2 className={h2}>Annexe : formulaire de rétractation</h2>
      <div className="mt-4 space-y-3 rounded-xl border border-hairline bg-surface p-5 text-sm text-ink-secondary">
        <p>(Veuillez compléter et renvoyer le présent formulaire uniquement si vous souhaitez vous rétracter du contrat.)</p>
        <p>À l’attention de {v.nom} ({NOM_COMMERCIAL}), {adresse}, {v.email} :</p>
        <p>
          Je/nous (*) vous notifie/notifions (*) par la présente ma/notre (*) rétractation du contrat portant sur la vente
          du bien (*) ci-dessous :
        </p>
        <p>Commandé le (*)/reçu le (*) :</p>
        <p>Nom du (des) consommateur(s) :</p>
        <p>Adresse du (des) consommateur(s) :</p>
        <p>Signature du (des) consommateur(s) (uniquement en cas de notification du présent formulaire sur papier) :</p>
        <p>Date :</p>
        <p>(*) Rayez la mention inutile.</p>
      </div>
    </div>
  );
}
