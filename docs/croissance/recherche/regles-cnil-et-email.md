# Mesure des ventes, attribution, relance de panier, newsletter : ce que disent la CNIL, Google et Stripe

Recherche du 2026-12-20. Toutes les pages citées ont été lues ce jour-là, sauf mention contraire.
Ce document rassemble des sources ; il ne remplace pas l'avis d'un juriste. Une citation entre
guillemets est recopiée telle quelle (moins de 15 mots). Le reste est un résumé, ou une déduction
signalée comme telle.

## Ce qu'il faut retenir

1. **Attribution d'une commande à sa source** : garder les UTM, le référent ou la page d'entrée
   dans le navigateur (sessionStorage, cookie) relève de l'article 82 ; ni l'exemption « mesure
   d'audience » ni l'exemption « strictement nécessaire » ne couvrent le rattachement à une
   commande. Lire l'URL et le Referer côté serveur n'en sort pas clairement : le CEPD range les
   paramètres d'URL de suivi dans l'article 5(3). Voie prudente : seulement après accord au bandeau.
2. **GA4 n'entre pas dans l'exemption** de la CNIL (Google réutilise les données). Il reste derrière
   le bandeau.
3. **Consent Mode** : aucune position de la CNIL trouvée. Le mode basique n'envoie rien avant accord ;
   c'est le seul sans question ouverte.
4. **Relance de panier = prospection** pour la CNIL (FAQ du 22 juillet 2026) : consentement préalable,
   et un pixel de suivi dans ce courriel n'est jamais exempté.
5. **Stripe Checkout** ne rend pas l'e-mail d'une session expirée à une boutique française : la case
   « offres promotionnelles » n'existe que pour les vendeurs et clients des États-Unis. L'e-mail et
   l'accord doivent être recueillis sur le site, avant Stripe.

---

## 1.c Attribution d'une commande à sa source (traitée en premier)

Question : enregistrer sur la commande les paramètres UTM, le référent et la page d'entrée. Deux
montages : (A) le navigateur les garde (sessionStorage ou cookie) jusqu'au paiement ; (B) le serveur
lit l'en-tête `Referer` et les paramètres d'URL quand la requête arrive, sans rien écrire dans le
navigateur.

### Ce que disent les textes

**Le stockage du navigateur est un traceur.**
- Les lignes directrices de la CNIL visent les cookies HTTP mais aussi « le "local storage" mis en
  œuvre au sein du standard HTML 5 » (§13). Délibération n° 2020-091 du 17 septembre 2020, toujours en
  vigueur. https://www.cnil.fr/sites/cnil/files/atoms/files/lignes_directrices_de_la_cnil_sur_les_cookies_et_autres_traceurs.pdf
- Elles s'appliquent « qu'il s'agisse ou non de données à caractère personnel » (§14), ce que
  répète la FAQ cookies (question 8). https://www.cnil.fr/fr/cookies-et-autres-traceurs/regles/cookies/FAQ
- Déduction : sessionStorage n'est pas nommé, mais c'est le même stockage Web que localStorage. Le
  montage A est donc une écriture puis une lecture sur le terminal, soumise à l'article 82.

**L'exemption « mesure d'audience » ne couvre pas l'attribution.**
- Lignes directrices §51 : les traceurs exemptés servent à « produire des données statistiques
  anonymes » ; les données ne peuvent être « recoupées avec d'autres traitements » ni transmises à
  des tiers. Rattacher la source à une commande nominative est un recoupement avec le fichier clients
  (déduction).
- Outil d'auto-évaluation de la CNIL (juillet 2025), section 3 : une solution exemptée doit
  désactiver « toute mesure à visée marketing », dont la mesure « des canaux d'acquisition » et la
  « performance de campagnes publicitaires ». Section 4 : « désactivation de toute collecte […] d'UTM
  ou d'identifiant de campagne dans les URLs » ; le référent, s'il est collecté, « se limite au
  domaine ». https://www.cnil.fr/sites/default/files/2025-07/outil_d_auto-evaluation_mesure_d_audience.pdf
- Le même outil limite une mesure exemptée à trois sortes d'événements (présence sur une page, clic,
  temps de chargement ou de lecture). Une conversion rattachée à une commande n'en fait pas partie.

**L'exemption « strictement nécessaire » ne la couvre pas non plus.**
- Lignes directrices §49 : est exempté le traceur qui garde « le contenu d'un panier d'achat » ou sert
  « à facturer à l'utilisateur » ses achats. Connaître la source de la commande n'est nécessaire ni
  au panier ni à la facture (déduction).
- FAQ cookies, question 13 : les traceurs de « facturation des opérations d'affiliation » ne sont pas
  exemptés. C'est le cas le plus proche de l'attribution d'une vente à sa source. À l'inverse
  (question 14), le cashback est exempté parce que c'est un service que l'internaute a demandé.
- FAQ cookies, question 34 : mesurer « la performance de la publicité » passe en général par des
  traceurs soumis au consentement.

**Lire l'URL et le Referer côté serveur (montage B) ne sort pas clairement de l'article 82.**
- Lignes directrices 2/2023 du CEPD (version 2.0 du 7 octobre 2024), §49 : les liens de suivi servent
  aux sites marchands « to identify the origin of their inbound source of traffic ». §50 : leur
  distribution vaut stockage, au moins par le cache du navigateur, donc l'article 5(3) s'applique. §51 :
  ajouter une information de suivi à une URL est une instruction au terminal de la renvoyer ; sa
  collecte est un « gaining of access ».
  https://www.edpb.europa.eu/system/files/2024-10/edpb_guidelines_202302_technical_scope_art_53_eprivacydirective_v2_en_0.pdf
- Même texte, §43 : s'appuyer sur les en-têtes HTTP pour collecter de l'information « can lead to the
  application of Article 5(3) ». Le texte cite le `user agent` et l'en-tête `accept`, pas le Referer.
- FAQ CNIL sur les pixels, question 1 (22 juillet 2026) : les liens « traçants », qui contiennent
  « un identifiant ou un autre paramètre », impliquent des opérations de lecture ou d'écriture ; ceux
  qui les utilisent doivent respecter l'article 82, en renvoyant aux lignes directrices 2/2023.
  https://www.cnil.fr/fr/faq-recommandation-pixels-courriers-electroniques
- Un texte de la CNIL qui dirait que le seul en-tête Referer, lu par le serveur, échappe à
  l'article 82 : **non trouvé** (cherché sur cnil.fr et edpb.europa.eu, 2026-12-20).
- Réponse la plus prudente : traiter le montage B comme le montage A. Le CEPD et la CNIL rangent les
  paramètres de suivi dans les URL sous l'article 82 ; pour le Referer seul, la question reste ouverte.

**Le RGPD s'ajoute à l'article 82.** Une source rattachée à une commande nominative est une donnée
personnelle (lignes directrices §15). Le référentiel CNIL des activités commerciales classe les
« Statistiques de vente » sous l'intérêt légitime (délibération n° 2021-131).
https://www.cnil.fr/sites/default/files/atoms/files/referentiel_traitements-donnees-caractere-personnel_gestion-activites-commerciales.pdf
L'intérêt légitime vaut pour le traitement en base, pas pour la lecture sur le terminal, qui reste
soumise à l'article 82 (déduction tirée de la séparation que fait la CNIL entre les deux régimes,
lignes directrices §15).

**À noter côté Stripe** : l'objet Checkout Session porte un champ `marketing_attributions` (utm_source,
utm_medium, click_id…) et un booléen `ad_conversion.consent_collected`.
https://docs.stripe.com/api/checkout/sessions/object.md?query=marketing_attributions
Je n'ai pas étudié comment Stripe le remplit ; il ne change rien à la règle ci-dessus.

### Ce qu'une petite boutique peut faire sans risque

Lire les UTM, le référent et la page d'entrée, et les garder en sessionStorage, **seulement si le
visiteur a accepté la mesure au bandeau**, avec une finalité nommée (par exemple « mesurer d'où
viennent les commandes ») ; sans accord, ne rien garder et ne rien inscrire sur la commande, y compris
côté serveur. Pour connaître l'origine des ventes sans traceur, deux moyens sans lecture du terminal
(propositions, pas des textes) : une question facultative « Comment nous avez-vous connus ? » au moment
de commander, et un code promo propre à chaque canal (Discord, newsletter, salon).

---

## 1.a Exemption de consentement pour la mesure d'audience

### Conditions (version en vigueur)

Texte de référence : lignes directrices, délibération n° 2020-091 du 17 septembre 2020, article 5,
§50-52. La recommandation qui les accompagne a une version consolidée publiée le 16 janvier 2026
(délibération n° 2020-092 modifiée par la n° 2025-131 du 18 décembre 2025, sur le consentement
multi-terminaux) ; ce changement ne touche pas la mesure d'audience.
https://www.cnil.fr/sites/default/files/2026-01/recommandation_cookies_consolidee.pdf

Conditions (lignes directrices §51, FAQ cookies question 9, fiche « Mesurer la fréquentation de vos
sites web » https://www.cnil.fr/fr/mesurer-la-frequentation-de-vos-sites-web-et-de-vos-applications,
page « Cookies : solutions pour les outils de mesure d'audience » mise à jour le 4 juillet 2025
https://www.cnil.fr/fr/cookies-et-autres-traceurs/regles/cookies-solutions-pour-les-outils-de-mesure-daudience) :

- finalité « strictement limitée à la seule mesure de l'audience », pour le compte exclusif de
  l'éditeur : mesure des performances, problèmes de navigation, ergonomie, puissance des serveurs,
  contenus consultés ;
- uniquement des statistiques anonymes ;
- pas de suivi de la navigation sur d'autres sites ou applications ;
- pas de recoupement avec d'autres traitements, pas de transmission à des tiers.

Recommandations (même fiche) :
- informer les utilisateurs, par exemple dans la politique de confidentialité ;
- durée de vie des traceurs de « treize mois », sans prorogation à chaque visite ;
- conservation des informations « pour une durée maximale de vingt-cinq mois » ;
- réexamen périodique de ces durées.

Droit d'opposition : la mesure exemptée reste un traitement soumis au RGPD ; s'il repose sur
l'intérêt légitime, il faut un moyen de s'opposer « aisément accessible » (FAQ cookies, question 10).
L'outil d'auto-évaluation propose un bouton ou un lien d'opposition dans la politique de
confidentialité.

Critères techniques de l'outil d'auto-évaluation (juillet 2025) : en-têtes HTTP réduits (version
majeure du navigateur), trois sortes d'événements au plus, adresse IP réduite à la ville puis privée
d'au moins un octet, cookie interne au site, pas d'UTM, référent réduit au domaine, statistiques
arrondies « à la dizaine la plus proche », pas de rejeu de session, prestataire en sous-traitant
sans réutilisation des données.

### Solutions listées par la CNIL

La CNIL **ne publie plus de liste**. FAQ cookies, question 12 : elle a remplacé son programme
d'évaluation, qui recensait les solutions retenues, par l'outil d'auto-évaluation que remplit chaque
fournisseur. La page du 4 juillet 2025 ne nomme aucune solution. Matomo, AT Internet ou Piano : aucune
mention sur les pages CNIL lues. Matomo publie son propre guide de réglage (matomo.org, trouvé par
recherche, non lu) : c'est la parole du fournisseur, pas celle de la CNIL.

### GA4 peut-il être exempté ?

Non, d'après la CNIL :
- la fiche « Mesurer la fréquentation » range hors exemption les offres dont le fournisseur réutilise
  les données pour son compte, et cite Google Analytics en exemple ; pour en bénéficier, il faut un
  engagement contractuel de non-réutilisation ;
- elle rappelle la décision SAN-2020-008 : ces cookies « ne sont pas strictement nécessaires à la
  fourniture du service ».

Transferts : depuis la décision d'adéquation du 10 juillet 2023 (Data Privacy Framework), les
transferts vers des entités américaines certifiées « peuvent se faire librement » (page CNIL du
15 novembre 2023, https://www.cnil.fr/fr/mesure-daudience-et-transferts-de-donnees-comment-mettre-son-outil-de-mesure-daudience-en-conformite).
Google indique que Google LLC « certifie son adhésion aux principes » du cadre (page datée « À compter
du 23 août 2025 », https://policies.google.com/privacy/frameworks?hl=fr). La CNIL précise que
l'exemption et les transferts sont deux questions distinctes.

### Ce qu'une petite boutique peut faire sans risque

Garder GA4 derrière le bandeau, avec un bouton « Tout refuser » au même niveau que « Tout accepter ».
Si elle veut des chiffres de fréquentation sans bandeau, prendre un outil que son fournisseur déclare
conforme à l'outil d'auto-évaluation, réglé sans UTM ni événement d'achat, et le dire dans la
politique de confidentialité.

---

## 1.b Google Consent Mode v2 : basique ou avancé

### Ce que dit Google

Page « Consent mode overview » (developers.google.com, sans date affichée)
https://developers.google.com/tag-platform/security/concepts/consent-mode :
- **basique** : les balises Google ne se chargent pas avant que l'utilisateur ait répondu au
  bandeau ; avant accord, rien ne part vers Google, pas même l'état du consentement ;
- **avancé** : les balises se chargent dès l'ouverture du site ; tant que le consentement est
  refusé, elles envoient des mesures sans cookie qui contiennent l'horodatage, le user agent, le
  référent, l'état du consentement, un nombre aléatoire tiré à chaque page, et un drapeau « clic
  publicitaire » oui/non.

Page d'aide Analytics « Consent mode on websites and mobile apps »
https://support.google.com/analytics/answer/9976101 :
- les pings portent des « headers added passively by the browser » ;
- « Google Analytics does not store or log IP addresses » ;
- Analytics se sert de ces pings pour la modélisation ; en mode basique, pas de données modélisées.

### Position de la CNIL

**Non trouvé** : aucune page de cnil.fr ne traite du Consent Mode ni des pings sans cookie (cherché
sur cnil.fr, « consent mode », 2026-12-20). Les avis trouvés viennent de blogs d'agences et ne sont
pas repris ici.

Textes officiels qui s'appliquent, à défaut de position dédiée :
- l'article 82 s'applique que les données soient personnelles ou non (FAQ cookies, question 8) ;
- un code JavaScript qui fait envoyer des requêtes par le navigateur vaut « accès » au terminal
  (CEPD 2/2023, §33) ;
- anonymiser sur le terminal ne suffit pas à exempter la collecte (FAQ pixels, question 18, à
  propos des pixels ; même logique pour le web, déduction) ;
- GA n'est pas dans l'exemption (voir 1.a).

Déduction : en mode avancé, la balise lit et envoie des informations du terminal sans accord, pour
une finalité (Analytics et sa modélisation) que la CNIL ne range pas dans l'exemption. Rien ne
l'autorise dans les textes lus ; rien ne l'interdit en toutes lettres non plus.

### Ce qu'une petite boutique peut faire sans risque

Le mode basique : la balise GA4 ne se charge qu'après « Accepter ». On perd la modélisation des
visiteurs qui refusent, et on n'a aucune question ouverte avec la CNIL.

---

## 1.d Événements e-commerce GA4 et données personnelles

- Conditions d'utilisation de Google Analytics, section 7 (mise à jour du 15 mai 2023) : ne pas
  transmettre à Google d'information, « hashed or otherwise », que Google pourrait reconnaître comme
  personnellement identifiante. https://marketingplatform.google.com/about/analytics/terms/us/
- Même section : la politique de confidentialité doit annoncer l'usage de Google Analytics et des
  cookies.
- Page d'aide « Best practices to avoid sending Personally Identifiable Information (PII) »
  https://support.google.com/analytics/answer/6366371 : exemples cités, adresses e-mail, numéros de
  téléphone personnels, noms ; fuites fréquentes dans les URL et titres de page (« PII is often
  inadvertently sent in these URLs and titles »), les champs saisis par l'utilisateur, les dimensions
  personnalisées, les paramètres de campagne (utm_*) et les paramètres d'événements.
- Ce que Google fait s'il trouve des PII : non indiqué sur cette page.

### Ce qu'une petite boutique peut faire sans risque

Dans `purchase`, `add_to_cart` et les autres : numéro de commande interne comme `transaction_id`,
identifiant et nom du produit, prix, quantité, devise. Jamais d'e-mail, de nom, de téléphone ou
d'adresse, même chiffré, ni dans les paramètres ni dans l'URL de la page de confirmation (pas de
`?email=` dans l'adresse de retour de Stripe).

---

## 1.e Mesure côté serveur (Measurement Protocol depuis le webhook Stripe)

### Ce que dit Google

- « The intent of the Measurement Protocol is to augment automatic collection », pas de la
  remplacer ; il faut un balisage gtag, Tag Manager ou Firebase.
  https://developers.google.com/analytics/devguides/collection/protocol/ga4
- Les événements envoyés ainsi « functionally adopt user privacy settings » des interactions en ligne
  (même page).
- Le `client_id` doit correspondre à celui de la balise du site ; ne pas fabriquer de `session_id`
  côté serveur, reprendre celui de la session gtag, dans les 24 heures ; événements antidatables de
  72 heures au plus.
  https://developers.google.com/analytics/devguides/collection/protocol/ga4/sending-events?client_type=gtag
- Objet `consent` de la requête : `ad_user_data` et `ad_personalization`, valeurs `GRANTED` ou
  `DENIED` ; s'il manque, Analytics reprend le consentement des interactions en ligne du même client.
  `analytics_storage` n'apparaît pas dans la référence du protocole (non trouvé).
  https://developers.google.com/analytics/devguides/collection/protocol/ga4/reference
- Dédoublonnage : « Google Analytics deduplicates purchase events with the same transaction ID » ;
  ne jamais envoyer un identifiant vide, sinon tous les achats à `transaction_id=""` sont fusionnés.
  La page ne précise ni la portée ni la fenêtre de temps.
  https://support.google.com/analytics/answer/12313109
- Politique d'Analytics (SDK et User ID) : obtenir le consentement ou offrir un refus, et ne rien
  envoyer qui identifie une personne. https://developers.google.com/analytics/devguides/collection/protocol/policy

### Le consentement s'applique-t-il ?

- Un texte de la CNIL sur la mesure côté serveur : **non trouvé** (cherché sur cnil.fr).
- L'article 82 vise la lecture et l'écriture sur le terminal. L'appel de serveur à serveur ne touche
  pas le terminal, mais le `client_id` qu'il transporte vient du cookie `_ga`, posé et lu grâce à
  l'accord du visiteur (déduction).
- Les lignes directrices (§47-48) rattachent l'exemption à la finalité : un traceur posé pour une
  finalité ne sert pas une autre sans accord. Envoyer à Google l'achat d'un visiteur qui a refusé
  contournerait son refus (déduction).

### Ce qu'une petite boutique peut faire sans risque

N'envoyer l'achat par le Measurement Protocol que si la commande porte un `client_id` relevé après
accord au bandeau, avec `consent` à `DENIED` pour les deux champs publicitaires, et le même
`transaction_id` (numéro de commande) que l'événement envoyé par le navigateur, pour que GA4 compte
l'achat une fois. Sans accord, ne rien envoyer : compter ces ventes dans sa propre base, au titre des
« Statistiques de vente » du référentiel CNIL.

---

## 2. Relance de panier abandonné par e-mail

### 2.a Position de la CNIL

**La relance de panier est de la prospection.**
- FAQ de la CNIL sur la recommandation pixels (22 juillet 2026), question 16, ligne « Un courriel de
  relance panier » : réponse « Non » (pas transactionnel). Ce sont des « courriels promotionnels qui
  relèvent de l'article 34-5 du CPCE » et qui « nécessitent donc le consentement préalable du
  destinataire » ; leur but est d'« inciter le destinataire à finaliser un achat ». Un pixel de suivi
  dans ce courriel « ne peut pas être exempté de consentement préalable ».
  https://www.cnil.fr/fr/faq-recommandation-pixels-courriers-electroniques
- FAQ cookies, question 15 : les traceurs qui suivent la navigation pour relancer par courriel, y
  compris pour « valider un panier d'achat abandonné », demandent le consentement ; l'article L34-5
  s'ajoute. Un seul consentement peut couvrir les deux, par exemple « une même case à cocher, décochée
  par défaut ». Il faut pouvoir prouver qu'il a été recueilli.
  https://www.cnil.fr/fr/cookies-et-autres-traceurs/regles/cookies/FAQ

**La recommandation de 2025-2026 sur les pixels.** Projet soumis à consultation du 12 juin au
24 juillet 2025, version adoptée le 12 mars 2026, publiée au Journal officiel le 14 avril 2026 (FAQ,
question 25). https://www.cnil.fr/sites/default/files/2026-04/recommandation-pixels_de_suivi.pdf
- §3.1 : mesurer le taux d'ouverture pour « optimiser les performances des campagnes » demande le
  consentement.
- §3.2 : seuls deux usages sont exemptés (sécurité d'une authentification ; délivrabilité, en ne
  gardant que la date de dernière ouverture), et seulement dans un courriel demandé par le
  destinataire.
- §4 : un consentement unique peut couvrir la prospection et des pixels aux finalités connexes.
- « Point d'attention » : le régime du pixel est « indépendant » de celui de l'envoi du courriel.
- La CNIL demande des retours d'expérience sur cette recommandation jusqu'au jeudi 31 décembre 2026
  (page du 20 novembre 2026, https://www.cnil.fr/fr/recommandation-pixels-retour-dexperience).

**Base légale** : le consentement (article L34-5 et article 6.1.a du RGPD). L'exception « client
existant » n'est pas évoquée par la CNIL pour la relance de panier, et la page sur la prospection
précise qu'elle ne vaut pas sans vente, même si la personne a créé un compte : « la simple création
d'un compte ne signifie pas qu'il y aura une commande ».
https://www.cnil.fr/fr/la-prospection-commerciale-par-courrier-electronique-sms-mms-et-automate-dappel
(page du 10 juin 2026).

**Information à la collecte** : article 13 du RGPD (voir partie 4), dont la finalité, la base
légale et le droit de retirer son accord. Le consentement doit être « libre, spécifique, éclairé et
univoque », par « une case à cocher dédiée et qui ne soit pas pré-cochée » ; accepter les CGV ne
suffit pas (même page CNIL).

**Opposition et retrait** : article 21.2 et 21.3 du RGPD (opposition à la prospection à tout moment,
les données ne sont plus traitées à cette fin) ; article 7.3 (retirer son accord aussi simplement que
le donner). https://eur-lex.europa.eu/legal-content/FR/TXT/HTML/?uri=CELEX:32016R0679
Chaque message doit donner l'identité de l'expéditeur et un moyen simple de refuser les suivants
(page CNIL prospection). Réponse aux demandes de droits « sous un mois maximum » (même page).

**Délai avant relance** : aucune règle trouvée (cherché sur cnil.fr, docs.stripe.com). Stripe
conseille seulement de noter les relances déjà envoyées « pour éviter l'envoi de courriers
indésirables ».

### 2.b Article L34-5 du CPCE

- **Texte exact non lu** : Légifrance a répondu par une vérification anti-robot (403) le 2026-12-20 ;
  je ne l'ai pas contournée. URL : https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000032229262
- L34-5 transpose l'article 13 de la directive 2002/58 (version consolidée, EUR-Lex)
  https://eur-lex.europa.eu/legal-content/FR/TXT/HTML/?uri=CELEX:02002L0058-20091219 :
  - 13.1 : prospection directe par courrier électronique seulement envers des personnes ayant donné
    leur « consentement préalable » ;
  - 13.2 : exception pour les coordonnées obtenues « dans le cadre de la vente », pour des « produits
    ou services analogues » du même vendeur, si le client peut s'opposer sans frais et simplement à la
    collecte et « lors de chaque message » ;
  - 13.4 : interdit de cacher l'identité de l'expéditeur ou d'omettre une adresse où demander l'arrêt.
- La CNIL résume la règle de la même façon (page prospection du 10 juin 2026) : consentement préalable
  pour les particuliers ; deux exceptions, le client existant pour des produits similaires et la
  prospection non commerciale.
- **Une relance de panier est-elle de la prospection ?** Oui pour la CNIL (FAQ pixels, question 16,
  citée plus haut).
- Loi n° 2025-594 du 30 juin 2025 : elle fait passer le démarchage téléphonique au consentement
  préalable à partir du 11 août 2026 (article L223-1 du code de la consommation), d'après des sources
  secondaires (actu-juridique.fr, service-public.gouv.fr dans les résultats de recherche). Je n'ai pas
  pu vérifier si elle modifie L34-5 pour le courriel.

### 2.c Stripe Checkout et les paniers abandonnés

Doc « Récupérer des paniers abandonnés » https://docs.stripe.com/payments/checkout/abandoned-carts.md?ui=full-page :
- une session non payée expire à `expires_at` (24 heures par défaut, 30 minutes au minimum) et
  déclenche le webhook `checkout.session.expired` ;
- `after_expiration.recovery.enabled` fait générer une URL de récupération, valable 30 jours
  (`after_expiration.recovery.expires_at`) ; l'ouvrir crée une copie de la session expirée ;
  `allow_promotion_codes` permet un code promo dans la session recréée ;
- `recovered_from`, sur la nouvelle session payée, donne la session d'origine : c'est ainsi qu'on
  mesure les relances qui ont abouti ;
- l'exemple de code de Stripe dit que l'e-mail n'est pas rendu dans ce webhook « unless they give
  consent for promotional content ».

Référence de l'objet Session https://docs.stripe.com/api/checkout/sessions/object.md?query= :
`customer_details.email` contient l'e-mail du Customer s'il en existe un, à la fin ou à l'expiration
de la session ; sinon, seulement si le client a consenti aux contenus promotionnels.

**La case de consentement de Stripe n'existe pas pour une boutique française.**
- `consent_collection.promotions` : « Only available to US merchants and US customers. »
  (référence de création de session, https://docs.stripe.com/api/checkout/sessions/create.md?query=)
- Doc « Demander le consentement » : disponible seulement si l'entreprise et ses clients se trouvent
  aux États-Unis. https://docs.stripe.com/payments/checkout/promotional-emails-consent.md?ui=full-page
- Stripe ajoute qu'on n'a pas besoin de cette case si l'on recueille l'e-mail et l'accord avant
  Checkout (doc paniers abandonnés).
- `after_expiration.recovery` : aucune limite de pays dans la référence de l'API (cherché ; la
  restriction ne vise que `consent_collection.promotions`).
- Doc « E-mails promotionnels conformes » : chaque e-mail promotionnel donne l'expéditeur et un moyen
  de se désabonner ; mettre à jour sa politique de confidentialité ; Stripe se présente comme simple
  prestataire, pas comme responsable des données clients.
  https://docs.stripe.com/payments/checkout/compliant-promotional-emails.md

### Ce qu'une petite boutique peut faire sans risque

Demander l'e-mail sur son propre site avant d'envoyer vers Stripe, avec une case décochée distincte
(« M'envoyer un rappel si je ne termine pas ma commande »), et garder la preuve de l'accord (date,
texte de la case, version du formulaire). Créer la session avec `customer_email` et
`after_expiration.recovery.enabled`, et, à `checkout.session.expired`, relancer une seule fois les
seuls clients qui ont coché la case, sans pixel de suivi, avec l'identité de la boutique et un lien de
désinscription. Sans case cochée, pas de relance, même pour un client qui a déjà acheté.

---

## 3. Newsletter

**Prospects (personnes qui n'ont jamais acheté)** : consentement préalable, case dédiée non cochée,
CGV insuffisantes. La CNIL propose la formule : « J'accepte que mes informations soient utilisées pour
de la prospection commerciale par [courrier électronique] ». Case pré-cochée « interdite » (page
prospection du 10 juin 2026).

**Clients existants** : exception de l'article 13.2 de la directive, pour des produits analogues,
avec opposition proposée à la collecte et dans chaque message. L'exemple CNIL d'un site marchand
(page du 7 février 2022) https://www.cnil.fr/fr/exemple-dinformation-clients-dun-site-de-vente-en-ligne-prospection-par-courriel-et-transmission-de :
- produits analogues : base légale intérêt légitime, case d'opposition « Je m'oppose à ce que la
  société ABCD me propose par courriel » des produits analogues à ceux déjà commandés ;
- autres produits : base légale consentement, case « J'accepte que la société ABCD me propose par
  courriel de nouveaux produits ou services ».

**Mentions de chaque message** : identité de l'expéditeur et moyen simple de refuser les envois
suivants (page CNIL prospection ; directive, article 13.4). L'exemple CNIL ajoute qu'un lien de
désinscription « doit systématiquement figurer » sur chaque envoi.

**Preuve du consentement** :
- article 7.1 du RGPD : le responsable doit « être en mesure de démontrer » le consentement ;
- référentiel CNIL des activités commerciales : le consentement « doit être conservé à titre
  probatoire » ;
- la CNIL a ouvert le 22 janvier 2026 une concertation pour une recommandation sur la preuve du
  consentement en marketing ; aucune recommandation publiée trouvée au 2026-12-20.
  https://www.cnil.fr/fr/marketing-la-cnil-ouvre-une-concertation-sur-la-preuve-du-consentement
- Double confirmation par e-mail (« double opt-in ») : présentée comme obligation nulle part dans les
  pages lues (non trouvé).

**Durées** (référentiel CNIL) : prospect, trois ans à compter de la collecte ou du dernier contact
venu de lui ; un clic dans un courriel compte comme contact, la seule ouverture non ; client, durée de
la relation puis trois ans. Liste d'opposition : trois ans (exemple CNIL).

**Pixel dans la newsletter** : FAQ pixels, question 17 : un pixel de délivrabilité peut être exempté
si la personne a demandé la newsletter (consentement L34-5) ; pas si elle est envoyée au titre de
l'exception client. Mesurer l'ouverture pour juger les campagnes demande toujours le consentement
(recommandation, §3.1). Après un refus, ne pas redemander avant six mois est une « bonne pratique »
(FAQ, question 24).

### Ce qu'une petite boutique peut faire sans risque

Une case décochée « Recevoir la newsletter » pour tous, clients compris ; garder la date, le texte de
la case et la page d'inscription ; un lien de désinscription en un clic dans chaque envoi, et une
liste d'opposition gardée trois ans. Couper les pixels d'ouverture dans l'outil d'envoi, ou les
annoncer dans le texte de la case.

---

## 4. Ce que la politique de confidentialité doit dire

L'article 13 du RGPD impose, au moment de la collecte : identité et coordonnées du responsable ;
finalités et base légale de chaque traitement ; intérêts légitimes s'il y en a ; destinataires ;
transferts hors UE et leur cadre ; durées de conservation ; droits d'accès, de rectification,
d'effacement, de limitation, d'opposition et de portabilité ; droit de retirer son consentement ; droit
de réclamation auprès de la CNIL ; caractère obligatoire ou non des données.
https://eur-lex.europa.eu/legal-content/FR/TXT/HTML/?uri=CELEX:32016R0679

Exigences propres aux outils :
- Google : annoncer l'usage de Google Analytics et des cookies (conditions GA, section 7).
- Stripe : dire comment l'e-mail sert aux envois promotionnels, y compris pour des visiteurs qui
  n'ont pas acheté (doc « E-mails promotionnels conformes »).
- CNIL : informer aussi des traceurs exemptés, par exemple dans la politique de confidentialité
  (recommandation consolidée, §5).

Contenu à ajouter, traitement par traitement (les durées en italique sont des propositions à
trancher, pas des règles) :

| Traitement | Base légale | Données | Destinataires, transferts | Durée |
|---|---|---|---|---|
| Mesure des ventes avec GA4 (événements e-commerce) | Consentement (art. 82 et 6.1.a) | Identifiant GA, pages vues, produits, montant, numéro de commande | Google ; transfert vers Google LLC, certifiée au Data Privacy Framework | Réglage GA4 : 2 ou 14 mois pour les données au niveau de l'utilisateur ([aide Google](https://support.google.com/analytics/answer/7667196)) ; cookies `_ga` : « 2 years » par défaut ([aide Google](https://support.google.com/analytics/answer/11397207)), réglable par `cookie_expires` |
| Origine de la commande (UTM, référent, page d'entrée) | Consentement pour la lecture sur le terminal | Source, support, campagne, domaine du référent, page d'entrée | Personne en dehors de la boutique | *Celle de la commande, ou plus courte* |
| Relance de panier | Consentement (L34-5, 6.1.a) | E-mail, contenu du panier, lien de reprise Stripe | Stripe (prestataire), outil d'envoi | *Jusqu'à la relance ; le lien Stripe expire après 30 jours* |
| Newsletter | Consentement, ou intérêt légitime pour des produits analogues envoyés aux clients | E-mail, date et preuve de l'accord | Outil d'envoi | 3 ans après le dernier contact ; liste d'opposition 3 ans |
| Statistiques de vente tirées de la base | Intérêt légitime (référentiel CNIL) | Commandes | Personne | Durée utile aux statistiques ou jusqu'à opposition |

Ajouter pour chacun : comment retirer son accord (lien du bandeau, lien de désinscription) et
comment s'opposer.

### Ce qu'une petite boutique peut faire sans risque

Une section par traitement, rédigée comme le tableau ci-dessus, en partant de l'exemple CNIL du site
marchand ; un lien vers le réglage du bandeau ; une adresse de contact pour les droits. Mettre la
page à jour le jour où chaque traitement entre en service, pas avant.

---

## Ce que je n'ai pas pu vérifier

- **Texte de l'article L34-5** : Légifrance renvoie une vérification anti-robot ; règle tirée de la
  directive 2002/58 (EUR-Lex) et des pages CNIL.
- **Modification de L34-5 par la loi n° 2025-594** pour le courriel : non vérifiée.
- **Position de la CNIL sur le Consent Mode** : non trouvée sur cnil.fr.
- **Texte CNIL sur la mesure côté serveur** et sur le seul en-tête Referer : non trouvés.
- **E-mail prérempli par `customer_email`** : je n'ai pas vérifié s'il revient dans
  `customer_details.email` à l'expiration quand aucun objet Customer n'existe ; la boutique l'a de
  toute façon dans sa base.

## Sources (consultées le 2026-12-20)

- CNIL, lignes directrices cookies, délibération n° 2020-091 : https://www.cnil.fr/sites/cnil/files/atoms/files/lignes_directrices_de_la_cnil_sur_les_cookies_et_autres_traceurs.pdf
- CNIL, recommandation cookies consolidée du 16 janvier 2026 : https://www.cnil.fr/sites/default/files/2026-01/recommandation_cookies_consolidee.pdf
- CNIL, FAQ cookies (page du 29 avril 2026) : https://www.cnil.fr/fr/cookies-et-autres-traceurs/regles/cookies/FAQ
- CNIL, solutions de mesure d'audience (4 juillet 2025) : https://www.cnil.fr/fr/cookies-et-autres-traceurs/regles/cookies-solutions-pour-les-outils-de-mesure-daudience
- CNIL, outil d'auto-évaluation (juillet 2025) : https://www.cnil.fr/sites/default/files/2025-07/outil_d_auto-evaluation_mesure_d_audience.pdf
- CNIL, mesurer la fréquentation (fiche du 27 janvier 2020) : https://www.cnil.fr/fr/mesurer-la-frequentation-de-vos-sites-web-et-de-vos-applications
- CNIL, mesure d'audience et transferts (15 novembre 2023) : https://www.cnil.fr/fr/mesure-daudience-et-transferts-de-donnees-comment-mettre-son-outil-de-mesure-daudience-en-conformite
- CNIL, recommandation pixels (adoptée le 12 mars 2026) : https://www.cnil.fr/sites/default/files/2026-04/recommandation-pixels_de_suivi.pdf
- CNIL, FAQ pixels (22 juillet 2026) : https://www.cnil.fr/fr/faq-recommandation-pixels-courriers-electroniques
- CNIL, prospection par courrier électronique (10 juin 2026) : https://www.cnil.fr/fr/la-prospection-commerciale-par-courrier-electronique-sms-mms-et-automate-dappel
- CNIL, exemple d'information clients d'un site marchand : https://www.cnil.fr/fr/exemple-dinformation-clients-dun-site-de-vente-en-ligne-prospection-par-courriel-et-transmission-de
- CNIL, référentiel gestion des activités commerciales : https://www.cnil.fr/sites/default/files/atoms/files/referentiel_traitements-donnees-caractere-personnel_gestion-activites-commerciales.pdf
- CNIL, concertation preuve du consentement (22 janvier 2026) : https://www.cnil.fr/fr/marketing-la-cnil-ouvre-une-concertation-sur-la-preuve-du-consentement
- CEPD, lignes directrices 2/2023, version 2.0 : https://www.edpb.europa.eu/system/files/2024-10/edpb_guidelines_202302_technical_scope_art_53_eprivacydirective_v2_en_0.pdf
- Directive 2002/58 consolidée : https://eur-lex.europa.eu/legal-content/FR/TXT/HTML/?uri=CELEX:02002L0058-20091219
- RGPD : https://eur-lex.europa.eu/legal-content/FR/TXT/HTML/?uri=CELEX:32016R0679
- Google, consent mode : https://developers.google.com/tag-platform/security/concepts/consent-mode et https://support.google.com/analytics/answer/9976101
- Google, PII : https://support.google.com/analytics/answer/6366371 ; conditions GA : https://marketingplatform.google.com/about/analytics/terms/us/
- Google, Measurement Protocol : https://developers.google.com/analytics/devguides/collection/protocol/ga4 , …/sending-events?client_type=gtag , …/reference ; dédoublonnage : https://support.google.com/analytics/answer/12313109 ; politique : https://developers.google.com/analytics/devguides/collection/protocol/policy ; conservation : https://support.google.com/analytics/answer/7667196
- Google, Data Privacy Framework : https://policies.google.com/privacy/frameworks?hl=fr
- Stripe : https://docs.stripe.com/payments/checkout/abandoned-carts.md?ui=full-page , https://docs.stripe.com/payments/checkout/promotional-emails-consent.md?ui=full-page , https://docs.stripe.com/payments/checkout/compliant-promotional-emails.md , https://docs.stripe.com/api/checkout/sessions/object.md?query= , https://docs.stripe.com/api/checkout/sessions/create.md?query=
- Légifrance, L34-5 (non lisible par mes outils) : https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000032229262
