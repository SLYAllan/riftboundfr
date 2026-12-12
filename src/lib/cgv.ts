// Relatif : Vitest tourne sans configuration, donc sans l'alias « @/ ».
import { aCompleter, NOM_COMMERCIAL, type VendeurComplet } from "./vendeur";

/**
 * Le texte des CGV, une seule fois : la page /cgv le rend, et le mail de confirmation le
 * joint en PDF. La loi demande de les remettre sur un support durable à la confirmation
 * (art. L. 221-13 du code de la consommation) ; un lien vers la page ne suffit pas, et une
 * copie à part aurait fini par dire autre chose que la page.
 * Balises : `**gras**` et `[mots](adresse)` (`texte-balise.ts`).
 */

export const VERSION_CGV = "12 décembre 2026";

export type BlocCgv =
  | { genre: "titre" | "sous-titre" | "texte"; texte: string }
  | { genre: "liste"; items: string[] }
  | { genre: "identite" }
  | { genre: "encadre"; ton: "alerte" | "loi" | "annexe"; titre?: string; paragraphes: string[] };

/** L'identité du vendeur, la même dans les CGV, leur PDF et les mentions légales. */
export function lignesIdentite(v: VendeurComplet): string[] {
  return [
    `**${v.nom}**, ${v.forme}, nom commercial ${NOM_COMMERCIAL}`,
    `Adresse : ${v.adresse.join(", ")}`,
    `SIRET : ${v.siret}`,
    `Immatriculation : ${v.rcs}`,
    `Code APE : ${v.ape}`,
    `Numéro de TVA intracommunautaire : ${v.tva}. TVA non applicable, art. 293 B du CGI.`,
    `Téléphone : ${v.telephone}`,
    `E-mail : [${v.email}](mailto:${v.email})`,
  ];
}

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

export interface ContexteCgv {
  v: VendeurComplet;
  /** `delaiExpedition(réglage)`, « sous 5 jours ouvrés » par défaut. */
  delai: string;
  /** `phraseRelais(tarifs, boxtalActif())` : vide sans point relais proposé. */
  relais: string;
}

export function contenuCgv({ v, delai, relais }: ContexteCgv): BlocCgv[] {
  const mail = `[${v.email}](mailto:${v.email})`;
  const adresse = v.adresse.join(", ");
  const t = (texte: string): BlocCgv => ({ genre: "texte", texte });
  const titre = (texte: string): BlocCgv => ({ genre: "titre", texte });
  const sous = (texte: string): BlocCgv => ({ genre: "sous-titre", texte });
  return [
    t(`Version du ${VERSION_CGV}.`),

    titre("1. Le vendeur"),
    t(`La boutique ${NOM_COMMERCIAL}, sur Riftbound France, est tenue par :`),
    { genre: "identite" },

    titre("2. À quoi s’appliquent ces conditions"),
    t("Elles s’appliquent aux ventes aux particuliers payées sur la boutique. Tu les acceptes au moment de payer, et la version qui vaut est celle en ligne le jour de ta commande. Les articles qui renvoient vers CardNexus ou Cardmarket s’achètent sur ces sites, à leurs conditions. Pour commander, tu dois être majeur ou avoir l’accord d’un parent."),

    titre("3. Les articles"),
    t("La boutique vend des produits scellés et des cartes à l’unité du jeu Riftbound. Pour chaque carte, la fiche indique l’extension, la langue, la variante et l’état, noté sur l’échelle de Cardmarket : voir le [guide des états](/boutique/etats)."),
    t("Quand la fiche montre des photos de l’exemplaire vendu, c’est la carte que tu recevras. Sinon, l’image sert à reconnaître la carte, et son état est celui écrit sur la fiche. Si, en préparant ta commande, le vendeur voit qu’une carte ne correspond pas à sa fiche, il t’écrit avant l’envoi : tu peux la refuser et être remboursé."),
    t("Le contenu d’un booster ou d’un display est tiré au hasard à la fabrication : aucune carte, aucune rareté et aucune valeur de revente ne sont promises."),

    titre("4. Prix"),
    t("Les prix sont en euros. TVA non applicable, art. 293 B du CGI. Les frais de port s’ajoutent au prix et sont affichés avant le paiement. Le prix dû est celui affiché quand tu commandes."),
    t("Un code de réduction se saisit dans le panier, un seul par commande. Il s’applique aux articles, pas à la livraison, dans ses conditions : date de fin, nombre d’utilisations, montant minimum. Le code de fidélité, envoyé par mail quand une commande part, vaut une fois pour une commande suivante, jusqu’à la date qu’il indique. Il ne se rembourse pas en argent, et il est annulé si la commande qui l’a fait gagner est remboursée, même en partie."),

    titre("5. Commande et paiement"),
    t("Les articles du panier sont réservés pendant le paiement. La commande est ferme une fois le paiement accepté. Le paiement passe par Stripe (carte bancaire, Apple Pay, Google Pay et autres moyens proposés au moment de payer) : aucune donnée bancaire ne passe par le site. Une confirmation et la facture partent ensuite par mail. Si un article payé n’est finalement plus disponible, le vendeur te prévient et te le rembourse."),

    titre("6. Précommandes"),
    t(`Une précommande est payée en entier à la commande. La date de sortie affichée est celle annoncée par l’éditeur. Le colis est expédié ${delai} après la réception du stock par le vendeur. Si la date de sortie change, tu es prévenu par mail et tu peux annuler depuis le lien de ce mail, avec remboursement en entier. Les précommandes sont servies dans l’ordre des paiements : si le vendeur reçoit moins de stock que prévu, les dernières attendent un réassort, tu es prévenu par mail et tu peux annuler à tout moment depuis le lien de ce mail, avec remboursement en entier. Si le produit ne sort pas, ou si aucun réassort n’arrive, ta précommande est annulée et remboursée en entier. Une offre de précommande (une réduction ou un cadeau dès un montant) peut s’appliquer : le panier en montre les conditions, et elle ne se cumule pas avec un code de réduction, la plus avantageuse des deux étant gardée. Le droit de rétractation de la section 9 vaut aussi pour les précommandes.`),

    titre("7. Expédition et livraison"),
    t(`La commande est expédiée ${delai} après le paiement, par La Poste, en Lettre suivie ou en Colissimo${relais}. Le numéro de suivi t’est envoyé par mail ; il fait foi de l’expédition. Les tarifs, les pays livrés et les délais d’acheminement sont sur la page [Livraison](/livraison).`),
    t("Si le délai n’est pas tenu, tu peux mettre le vendeur en demeure de livrer dans un délai supplémentaire raisonnable, puis annuler la commande s’il ne le fait pas (art. L. 216-6 du code de la consommation). Tu es alors remboursé en entier au plus tard 14 jours après."),

    titre("8. Réception du colis"),
    t("Le colis voyage aux risques du vendeur jusqu’à ce que toi, ou la personne que tu désignes, en preniez physiquement possession (art. L. 216-2 du code de la consommation)."),
    {
      genre: "liste",
      items: [
        "À la remise, regarde l’état du colis. S’il est abîmé ou ouvert et qu’on te fait signer, écris des réserves précises.",
        "Vérifie le contenu, et le film ou le scellé des produits scellés, avant de les ouvrir. Filmer l’ouverture du colis aide à prouver un problème.",
        `Signale tout colis abîmé, article manquant, scellé rompu ou erreur dans les 48 heures à ${mail}, avec des photos du colis, de l’étiquette et du contenu.`,
      ],
    },
    t("Ces 48 heures permettent d’ouvrir à temps une réclamation auprès de La Poste. Les dépasser ne t’enlève aucun droit : la rétractation, les garanties légales et la responsabilité du vendeur pendant le transport restent entières."),
    t("Un article abîmé pendant le transport revient au vendeur, qui paie le retour, puis il est remplacé s’il est encore disponible, ou remboursé frais de port compris, une fois l’article reçu et vérifié. Chaque commande est photographiée avant l’envoi. Pour un colis que le suivi dit livré et que tu n’as pas reçu, le vendeur ouvre une enquête auprès du transporteur ; il renvoie l’article ou te rembourse quand elle conclut que le colis ne t’a pas été remis."),

    titre("9. Droit de rétractation"),
    t("Tu as 14 jours à compter de la réception du colis (du dernier, si la commande arrive en plusieurs fois) pour te rétracter, sans avoir à te justifier."),
    sous("Prévenir le vendeur"),
    t(`Avant la fin de ces 14 jours, utilise la fonction [Renoncer au contrat ici](/boutique/retractation), en lien au bas de chaque page, dans tes mails de commande et sur la page de suivi. Tu confirmes ta déclaration, et un accusé de réception avec son contenu, sa date et son heure part à l’adresse mail que tu indiques. Tu peux aussi envoyer une déclaration claire à ${mail} ou par courrier à ${adresse}, avec ou sans le formulaire en annexe. Refuser le colis ou le renvoyer sans un mot ne suffit pas.`),
    sous("Renvoyer les articles"),
    t(`Renvoie-les à ${adresse}, au plus tard 14 jours après ta déclaration. Les frais de retour sont à ta charge. Protège les cartes comme à l’envoi, choisis un envoi suivi et garde la preuve de dépôt.`),
    {
      genre: "encadre",
      ton: "alerte",
      titre: "Produits scellés : ouvre-les seulement si tu les gardes",
      paragraphes: [
        "Ouvrir un booster, un display, un deck ou un coffret, ou abîmer son film, son blister ou son scellé, va au-delà de la manipulation nécessaire pour connaître le produit. Tu gardes ton droit de rétractation, mais le remboursement est réduit de la perte de valeur (art. L. 221-23 du code de la consommation). Pour un produit scellé, cette perte est totale : un produit scellé ouvert n’est pas remboursé. La même règle vaut pour une carte à l’unité renvoyée dans un état moins bon qu’à la réception. Les garanties légales de l’article 10 restent dues pour un produit défectueux.",
      ],
    },
    sous("Remboursement"),
    t("Le vendeur te rembourse au plus tard 14 jours après avoir été informé de ta rétractation, frais de livraison compris, sur le moyen de paiement utilisé pour la commande. Si tu avais choisi une livraison plus chère que la moins chère proposée, la différence n’est pas remboursée. Le remboursement peut attendre que les articles soient revenus, ou que tu aies prouvé leur expédition, selon ce qui arrive en premier."),

    titre("10. Garanties légales"),
    t(`Pour les mettre en œuvre, écris au vendeur à ${mail}.`),
    { genre: "encadre", ton: "loi", paragraphes: GARANTIES },

    titre("11. Réclamation et médiation"),
    t(`En cas de problème, écris d’abord au vendeur à ${mail}. Si ta réclamation écrite n’aboutit pas, tu peux recourir gratuitement, dans l’année qui la suit, au médiateur de la consommation : ${v.mediateur.length ? v.mediateur.join(", ") : aCompleter("nom, site et adresse du médiateur")}.`),

    titre("12. Données personnelles"),
    t("Le vendeur est responsable des données de ta commande : nom, adresse mail, numéro de téléphone, adresse de livraison, articles achetés et montants. Elles servent à encaisser, expédier, répondre à tes demandes et tenir la comptabilité ; le numéro de téléphone sert au transporteur, qui te prévient de la livraison. Elles vont à ceux qui en ont besoin pour cela : Stripe (paiement, avec un traitement possible hors de l’Union européenne), La Poste (livraison), Hetzner (hébergement) et le service qui envoie les mails."),
    t("Les commandes et les factures sont gardées 10 ans, la durée imposée aux pièces comptables. L’adresse laissée pour être prévenu d’un retour en stock ne sert qu’à ce message. Ton panier reste enregistré sur ton appareil."),
    t(`Tu peux demander à consulter, corriger, effacer ou recevoir tes données, ou à en limiter l’usage, et tu peux t’y opposer, en écrivant à ${mail}. Certaines doivent être gardées malgré une demande d’effacement, comme les factures. Tu peux aussi saisir la CNIL (cnil.fr).`),

    titre("13. Droit applicable"),
    t("Ces conditions relèvent du droit français. Si tu habites un autre pays, tu gardes les protections que sa loi t’accorde et qu’un contrat ne peut pas écarter."),

    titre("Annexe : formulaire de rétractation"),
    {
      genre: "encadre",
      ton: "annexe",
      paragraphes: [
        "(Veuillez compléter et renvoyer le présent formulaire uniquement si vous souhaitez vous rétracter du contrat.)",
        `À l’attention de ${v.nom} (${NOM_COMMERCIAL}), ${adresse}, ${v.email} :`,
        "Je/nous (*) vous notifie/notifions (*) par la présente ma/notre (*) rétractation du contrat portant sur la vente du bien (*) ci-dessous :",
        "Commandé le (*)/reçu le (*) :",
        "Nom du (des) consommateur(s) :",
        "Adresse du (des) consommateur(s) :",
        "Signature du (des) consommateur(s) (uniquement en cas de notification du présent formulaire sur papier) :",
        "Date :",
        "(*) Rayez la mention inutile.",
      ],
    },
  ];
}
