# Boutique UwUTCG : Google Merchant Center, données structurées, Search Console, Bing, avis marchands

Recherche du 20 décembre 2026. **Toutes les URL citées ont été consultées le 2026-12-20**, sauf mention
contraire. Les pages Google ont été lues par un outil qui résume : les citations entre guillemets sont
celles qu'il a rendues mot pour mot ; une ligne marquée « à relire » vient d'un résumé, pas d'une citation.
Ce qui n'a pas été trouvé est écrit « non trouvé », avec l'endroit où j'ai cherché.

Contexte : petite boutique française en ligne, cartes Riftbound à l'unité (état sur l'échelle Cardmarket),
scellé neuf avec EAN (boosters, displays, decks préconstruits), accessoires. But : fiches produits gratuites
(« free listings ») et résultats enrichis.

---

## 0. Ce qu'il faut retenir

1. **Merchant Center Next s'appelle de nouveau « Merchant Center » depuis juillet 2026** ; c'est la seule
   interface. La Content API for Shopping est arrêtée depuis le 18 août 2026 : un flux par API passe par la
   **Merchant API**. Pour une petite boutique, un **fichier XML ou TSV récupéré chaque jour** suffit.
2. **France : la livraison doit être déclarée** pour les fiches gratuites. La politique de retour est
   « recommandée » par Google, mais une page de retours absente du site est un motif de blocage.
3. **Adresse** : Google n'exige pas d'adresse affichée sur le site (une forme de contact suffit), mais exige
   une adresse d'entreprise dans Merchant Center et un **téléphone vérifié**. **La loi française, elle,
   exige l'adresse de domiciliation dans les mentions légales du site.** C'est le droit français qui force
   l'adresse publique, pas Google.
4. **Carte à l'unité = `condition: used`** à la lecture stricte de Google (« emballage d'origine ouvert »),
   avec `identifier_exists: no` et sans GTIN. **Scellé = `new` + GTIN (EAN-13 lu sur la boîte)**.
5. **Aucune règle Google trouvée sur les boosters, les cartes à collectionner ou le hasard** : ni dans la
   règle sur les jeux d'argent, ni dans le contenu non pris en charge. Les contrefaçons (et donc les
   « proxies ») sont interdites.
6. **Étoiles du magasin : environ 100 avis éligibles par pays sur 24 mois glissants**, via Google Customer
   Reviews (gratuit, ouvert à la France) ou un partenaire agréé (Trusted Shops, TrustPilot, Verified Reviews…).

---

## 1. Google Merchant Center

### 1.0 Quelle version, quelle API

| Constat | Source |
|---|---|
| Annonce de juillet 2026 : « Merchant Center Next is now Merchant Center ». Citation : « The platform you use today will simply be referred to as Google Merchant Center. » Rien à faire côté marchand. | https://support.google.com/merchants/answer/17252069 |
| Content API for Shopping : « officially reached its sunset on August 18, 2026 ». Depuis le 1er septembre 2026, des requêtes sans prolongation échouent par intermittence en HTTP 410 ; arrêt complet attendu début 2027. Formulaire de prolongation fermé après le 11 décembre 2026. Successeur : « migrate existing integrations to the Merchant API ». | https://developers.google.com/shopping-content/guides/sunset?hl=en |

### 1.a Conditions pour publier des fiches gratuites en France

**Activation.** Les nouveaux comptes sont inscrits d'office aux fiches gratuites ; pour un compte existant,
voir la carte « Free listings » sous « Marketing methods » (droit Admin requis). Le statut autorise
l'affichage, il ne le garantit pas.
Source : https://support.google.com/merchants/answer/9199328?hl=en

**Livraison obligatoire en France.** La page liste les pays où les réglages de livraison sont obligatoires
pour les fiches gratuites ; **la France en fait partie** (avec l'Allemagne, l'Espagne, l'Italie, le
Royaume-Uni, les États-Unis, etc.).
Source : https://support.google.com/merchants/answer/9199328?hl=en

**Politique de retour.** Présentée comme recommandée : « We recommend adding your return policy in Merchant
Center. » Mais les règles du compte demandent une politique visible sur le site, même si la boutique ne
reprend rien : « Even if you don't offer returns or refunds, still state your policy explicitly. »
Sources : https://support.google.com/merchants/answer/9199328?hl=en ·
https://support.google.com/merchants/answer/6363310?hl=en

**Règles du compte** (page « Follow Merchant Center guidelines to keep your account approved ») :

| Exigence | Citation | Source |
|---|---|---|
| Achat direct sur le site | « The products that you promote in Shopping need to be available for purchase through your online store. » Pas de lien d'affiliation. | https://support.google.com/merchants/answer/12756116?hl=en |
| Langue cohérente | site, données produits et langue déclarée identiques (résumé, à relire) | idem |
| Retours | politique dans les données produits et facile à trouver sur le site | idem |
| Paiement sécurisé | « Collect personal information, such as credit card numbers, securely on an SSL-protected page. » | idem |
| Contact | « Make your contact information clearly available on your website. » | idem |
| Moyen de paiement | « Make sure at least one conventional method of payment is available to users during checkout. » | idem |
| Conditions de vente | « Your site must clearly and conspicuously disclose all related conditions before and after purchase. » | idem |
| Tunnel d'achat | « Make sure users can successfully add products to the cart and fully complete the checkout process. » | idem |
| Activité du compte | « Sign in to your Merchant Center account at least one time every 14 months so that your account stays active. » | idem |

**Site « pleinement fonctionnel »** (motif « Website needs improvement ») : page « À propos » claire,
politique de retour, infos de livraison et d'entreprise ; pas de texte « Lorem Ipsum » ni d'image de
gabarit ; pas de lien en 404 ni de redirection vers l'accueil ; liens vers les réseaux sociaux justes.
Sources : https://support.google.com/merchants/answer/12056511?hl=en ·
https://support.google.com/merchants/answer/10740889?hl=en

#### Adresse, téléphone, contact : ce que Google demande

| Où | Exigence | Source |
|---|---|---|
| **Sur le site** | « Show at least a business address, phone number, email, contact form, or social media business profile on your online store. » Une seule forme suffit, visible avant le paiement. **L'adresse n'est pas obligatoire sur le site.** | https://support.google.com/merchants/answer/10248173?hl=en |
| **Cohérence** | nom, adresse et téléphone doivent être « identical in your website footer, contact page, and Merchant Center settings » (si on les affiche). | idem |
| **Dans Merchant Center** | « provide a verified phone number and business address in Merchant Center » ; étape 5 : « Verify your phone number ». | idem |
| Adresse dans Merchant Center | champs obligatoires (ligne 1, ville, code postal) ; l'adresse doit être celle où l'entreprise est enregistrée (résumé, à relire). Google dit utiliser ces infos « to display to users who view your products online ». **Si l'adresse elle-même est montrée au public : non trouvé** (cherché sur cette page, sur 6363310, 12756116 et la doc storebuilder). | https://support.google.com/merchants/answer/14286818?hl=en |
| Adresse exigée | « We require merchants to provide the name and address of their business. » Rien sur l'adresse personnelle ni sur un moyen de la masquer. | https://developers.google.com/merchant/storebuilder/online/sections/1_2A_3_business_information?hl=en |
| Téléphone | « Your merchants can have their account suspended if they don't have a verified phone number. » | https://developers.google.com/merchant/storebuilder/online/sections/1_2A_4_phone_verification?hl=en |

**Règle « Misrepresentation » (présentation trompeuse)** : elle ne demande pas d'adresse visible sur le
site. Elle interdit :
- « Present a false identity, business name, or contact information »
- « Hiding, omitting, or misrepresenting material details about your actual business location » (extrait)
- « Displaying a false or virtual physical address as your headquarters while operating entirely from an undisclosed region »

Sanctions : pour certaines fautes, « A warning will be issued at least 7 days prior to any suspension of your
account » ; pour les fautes graves, suspension « upon detection and without prior warning ».
Source : https://support.google.com/merchants/answer/6150127?hl=en

**Fiches gratuites et contact insuffisant.** En août 2022, Google a changé la sanction pour les fiches
gratuites seulement : un compte « Insufficient contact information » ou « Missing return and refund policy »
reste actif, mais ses produits ont une visibilité limitée (« limited visibility on Google »). La page Google
citée (support.google.com/merchants/answer/12464757) renvoie aujourd'hui une **404** : l'information vient
de Search Engine Roundtable, qui la cite.
Source : https://www.seroundtable.com/google-merchant-center-missing-return-refund-policy-or-insufficient-contact-33934.html

#### Adresse : ce que demande la loi française (c'est elle qui force l'adresse publique)

| Constat | Source |
|---|---|
| Fiche « Mentions obligatoires sur le site internet d'une entreprise », vérifiée le 13 octobre 2026. Pour une entreprise individuelle : nom et prénom avec « EI », puis « Adresse de domiciliation de l'entreprise, adresse mail et numéro de téléphone pour contacter l'entreprise. » Plus le n° RCS ou RNE, le n° de TVA « lorsqu'il est applicable », et l'hébergeur (nom, adresse, téléphone). Sanction indiquée : 75 000 € d'amende pour une entreprise individuelle. Les mentions peuvent aller dans les CGV ou sur une page à part. | https://entreprendre.service-public.gouv.fr/vosdroits/F37351 |
| Fiche « Domicilier son entreprise individuelle et son activité », vérifiée le 2 juillet 2026. Options : domicile (« Vous pouvez domicilier votre entreprise à votre adresse personnelle d'habitation »), local loué, cabinet de domiciliation agréé (contrat de « 3 mois minimum »), pépinière (moins de 6 mois d'existence), coworking. Le refus des cabinets ne vise que l'activité libérale : « Ils refusent les entreprises individuelles (EI), y compris les micro-entrepreneurs qui exercent une activité libérale » (encadré « À noter »). **Rien n'exclut une activité commerciale comme la vente de cartes.** | https://entreprendre.service-public.gouv.fr/vosdroits/F2160 |
| Même fiche : « L'entrepreneur individuel peut demander la non-diffusion publique de son adresse personnelle. » Cela vaut pour les registres (RNE, Annuaire des entreprises), **pas pour les mentions légales du site**, qui demandent l'adresse de domiciliation. | idem |

**Conclusion pour Allan.** Ne pas montrer son adresse personnelle sur le site n'est possible qu'en
domiciliant l'entreprise ailleurs (cabinet agréé, local, pépinière, coworking), puis en affichant cette
adresse-là partout : mentions légales, Merchant Center, données structurées. Une adresse de domiciliation
réelle, en France, pour une activité menée depuis la France, ne correspond pas à l'exemple interdit par
Google (adresse « virtuelle » pour masquer qu'on opère depuis une région non déclarée). **Le risque de
suspension vient d'une incohérence** (adresse différente entre site et Merchant Center) **ou d'une adresse
fausse**, pas de la domiciliation elle-même. Aucune page Google ne traite explicitement le cas d'une
domiciliation : **non trouvé** (cherché sur 6150127, 14286818, 10248173, 6363310, 12756116, storebuilder).

### 1.b Règles qui touchent les cartes à collectionner

**Catégorie Google (taxonomie version 2021-09-21, fichiers téléchargés le 2026-12-20)** :

| ID | Chemin anglais | Chemin français |
|---|---|---|
| **6997** | Arts & Entertainment > Hobbies & Creative Arts > Collectibles > Collectible Trading Cards | Arts et loisirs > Loisirs et arts créatifs > Articles de collection > Cartes à collectionner |
| **1247** | Toys & Games > Games > Card Games | Jeux et jouets > Jeux > Jeux de cartes |
| **6853** | Toys & Games > Games > Card Game Accessories | Jeux et jouets > Jeux > Accessoires pour jeux de cartes |
| 6177 | Office Supplies > Filing & Organization > Card Sleeves | Fournitures de bureau > Classement et organisation > Pochettes pour cartes |

Sources : https://www.google.com/basepages/producttype/taxonomy-with-ids.en-US.txt ·
https://www.google.com/basepages/producttype/taxonomy-with-ids.fr-FR.txt

L'attribut est **facultatif** et Google l'attribue seul : « All products are automatically assigned a product
category from Google's continuously evolving product taxonomy. » Google n'accepte une catégorie imposée que
dans des cas listés (attributs propres à une catégorie comme l'habillement, campagnes Google Ads par
catégorie, alcool). Format : l'ID ou le chemin, pas les deux.
Source : https://support.google.com/merchants/answer/6324436?hl=en
→ Pour UwUTCG : on peut l'envoyer (6997 pour les cartes à l'unité, 1247 pour le scellé, 6853 pour les
accessoires), sans en attendre d'effet. Le classement interne utile va dans `product_type`.

**Objets de collection** : aucune règle propre trouvée. **Non trouvé** (cherché dans la liste des règles
Shopping 6149970, la règle sur les jeux d'argent, le contenu non pris en charge, les contrefaçons).

**Contrefaçons** : « Google prohibits the sale or listing of counterfeit goods. » Exemples : « knock off,
replica, imitation, clone, faux, fake, mirror image ». Le mot « proxy » et les cartes ne sont pas cités ;
une reproduction non officielle d'une carte tombe sous « replica » / « imitation ».
Source : https://support.google.com/merchants/answer/6149993?hl=en

**Jeux d'argent** : permis, « Gambling-related physical items » (exemples : « Poker chips », « Playing
cards ») ; interdits : bons et codes bonus, loteries non nationales, « Physical lottery scratch cards ».
**Boosters, objets à contenu aléatoire, « mystery box » : non mentionnés.**
Sources : https://support.google.com/merchants/answer/6150164?hl=en ·
https://support.google.com/merchants/answer/12076889?hl=en

**Contenu non pris en charge** (billets, véhicules, produits financiers, livres numériques, monnaies,
cartes cadeaux Visa/Mastercard, services, immobilier, abonnements…) : rien sur les cartes à collectionner,
les précommandes ou les boîtes à contenu aléatoire. Le plus proche pour un code numérique de carte :
« online gaming currency » et « virtual currency ».
Source : https://support.google.com/merchants/answer/6150006?hl=en

**Marques et droits d'auteur** : classés en « restricted content » dans la liste des règles.
Source : https://support.google.com/merchants/answer/6149970?hl=en
Pour les images : pas de logo ajouté après coup (voir 1.c, `image_link`).

### 1.c Attributs du flux

Source principale : https://support.google.com/merchants/answer/7052112?hl=en (spécification des données
produits), complétée par la page de chaque attribut.

| Attribut | Obligatoire ? | Carte à l'unité | Scellé (booster, display, deck) | Source |
|---|---|---|---|---|
| `id` | Oui. Max 50 caractères, unique, stable | une référence par carte × finition × état × langue | référence interne (ou l'EAN) | 7052112 |
| `title` | Oui. 1 à 150 caractères ; on lit surtout les 70 premiers. Pas de majuscules partout, pas de texte promotionnel, ni prix, ni nom de boutique. Les détails de variante vont dans le titre. | nom de la carte, jeu, extension et numéro, finition, état, langue | type de produit, jeu, extension, langue | https://support.google.com/merchants/answer/6324415?hl=en |
| `description` | Oui. Max 5000 caractères, texte brut. Pas de lien vers la boutique ni d'info promo. | état détaillé, finition, langue | contenu de la boîte tel qu'imprimé | 7052112 |
| `link` | Oui. http(s), domaine vérifié. Une URL distincte par variante. | URL de la fiche qui sélectionne cet exemplaire | URL de la fiche | 7052112 · https://support.google.com/merchants/answer/6324507?hl=en |
| `image_link` | Oui. JPEG, WebP, PNG, GIF fixe, BMP, TIFF. **Minimum 500 × 500 px, appliqué à partir du 31 janvier 2027** ; Google recommande 1500 × 1500 px ou plus. Max 64 Mpx et 16 Mo. Pas de texte promotionnel, de filigrane, de bordure, de logo ajouté après coup, d'image générique ou « Coming soon ». Fond blanc : **non exigé** (la page demande seulement une vue nette du produit). | photo de la carte, sans incrustation | photo de la boîte | https://support.google.com/merchants/answer/6324350?hl=en |
| `additional_image_link` | Non. Jusqu'à 10 | verso, détail d'usure | faces de la boîte | 7052112 |
| `price` | Oui. Hors États-Unis et Canada, **TVA comprise**. Format `12.50 EUR`. Égal à la page et au paiement. | prix TTC | prix TTC | 7052112 |
| `availability` | Oui. `in_stock`, `out_of_stock`, `preorder`, `backorder`. Doit concorder avec la page, le paiement et les données structurées, sinon refus du produit. | `in_stock` / `out_of_stock` | `in_stock`, ou `preorder` avant la sortie | https://support.google.com/merchants/answer/6324448?hl=en |
| `availability_date` | Si `preorder` (ou `backorder`). ISO 8601, jusqu'à un an à l'avance, date visible sur la page. `preorder` : seulement pour un produit neuf pas encore sorti. | (vide) | date de sortie | 7052112 · 6324448 |
| `condition` | Obligatoire pour `used` et `refurbished`, facultatif pour `new`. Valeurs en anglais. `new` : « in its original packaging, and has not been opened » ; `used` si « the original packaging has been opened or is missing ». | **`used`**, quel que soit l'état Cardmarket (Mint à Poor) : la carte est sortie d'un booster ouvert. Google n'a pas de valeur « abîmé » dans le flux. | **`new`** | https://support.google.com/merchants/answer/6324469?hl=en |
| `brand` | Obligatoire « for each product with a clearly associated brand or manufacturer ». 1 à 70 caractères. « When in doubt don't provide a brand. » | la marque imprimée sur la carte ou son emballage (**à relever sur le produit**, je ne la devine pas) | la marque imprimée sur la boîte (à relever) | https://support.google.com/merchants/answer/6324351?hl=en |
| `gtin` | Recommandé pour tout produit qui en a un ; EAN-13 en Europe. « don't guess or make up a value ». Un produit d'occasion peut avoir un GTIN, à donner si possible. | vide, sauf si la carte porte un code-barres propre (à constater) | **EAN-13 lu sur la boîte** | https://support.google.com/merchants/answer/6324461?hl=en |
| `mpn` | Seulement sans GTIN du fabricant, et « Only provide an MPN if you're sure it's correct. » | vide (le numéro de collection n'est pas défini par Google comme un MPN : le mettre dans le titre) | vide | 7052112 |
| `identifier_exists` | Facultatif (défaut `yes`). `no` quand le produit n'a ni GTIN, ni MPN + marque. Avertissement si Google trouve qu'un identifiant existe. | **`no`** | ne pas l'envoyer | https://support.google.com/merchants/answer/6324478?hl=en |
| `google_product_category` | Facultatif, attribué par Google | `6997` | `1247` ; accessoires `6853` | voir 1.b |
| `product_type` | Facultatif. Max 750 caractères, chemin complet | ex. `Riftbound > Cartes à l'unité > <extension>` | ex. `Riftbound > Scellé > Displays` | 7052112 |
| `item_group_id` | **Obligatoire pour toutes les variantes en fiches gratuites.** Max 50. Variantes reconnues : couleur, motif, matière, âge, genre, taille, plus des dimensions libres par `variant_option` (voir 1.g). **L'état (neuf, occasion) n'est traité ni comme variante ni comme non-variante.** | finition normale ou foil : variante possible (`variant_option` `finish:…`, exemple « finish » donné par Google pour un fauteuil). État : **non trouvé**. Voir 1.g. | pas de variante | https://support.google.com/merchants/answer/6324507?hl=en |
| `item_group_title`, `variant_option` | Avec `item_group_id` : titre identique pour toutes les variantes du groupe ; paires `nom:valeur` séparées par des virgules | ex. `finish:foil` | (vide) | https://support.google.com/merchants/answer/6324507?hl=en |
| `shipping` | Livraison **obligatoire pour la France** en fiches gratuites ; l'attribut sert à remplacer les réglages du compte. Format `FR::Service:4.90 EUR`. | régler la livraison dans le compte plutôt que par produit | idem | 7052112 · 9199328 |
| `shipping_label` | Facultatif, max 100 | ex. `lettre-suivie` | ex. `colis` | 7052112 |
| `shipping_weight` | Seulement pour des tarifs au poids (ou calculés par transporteur) | si tarif au poids | idem | 7052112 · https://support.google.com/merchants/answer/6069284?hl=en |
| `return_policy_label` | Facultatif, max 100 ; sinon la politique du compte s'applique | inutile si une seule politique | idem | 7052112 |
| `returns` | Facultatif, remplace la politique du compte pour un produit (état `NEW`, `LIKE_NEW`, `USED`, `DEFECTIVE_ONLY`). Google conseille de s'en servir peu. | (vide) | (vide) | 7052112 |
| `ships_from_country` | Facultatif | `FR` | `FR` | 7052112 |
| `excluded_destination` | Facultatif. `Free_listings` retire un produit des fiches gratuites seulement | (vide) | (vide) | 7052112 |

### 1.g Variantes : une carte en plusieurs finitions et plusieurs états

| Constat | Source |
|---|---|
| `item_group_title` : nom du groupe, le même pour toutes les variantes d'un `item_group_id`. Exemple : « Google Logo T-shirt ». | https://support.google.com/merchants/answer/6324507?hl=en |
| `variant_option` : sert à « define all variant-identifying properties of the variants of the same product ». Paires `nom:valeur` séparées par des virgules, ex. `color:red,size:small`. L'exemple d'un fauteuil emploie `finish:natural` et `finish:varnished`, celui d'un téléphone `memory:32GB` : **des dimensions libres sont donc admises.** | idem |
| Pas des variantes : « a suit consisting of a jacket and pants », « a set of bath accessories » ; ne pas mettre d'`item_group_id` sur un produit « similar to other products, but not specifically a variant ». | idem |
| Chaque variante : son propre `id`, sa propre URL (chemin ou paramètre), et une page dont le titre, le prix, la disponibilité et l'image concordent avec la variante. | idem |
| Données structurées : `variesBy` n'accepte que color, size, suggestedAge, suggestedGender, material, pattern ; chaque variante doit pouvoir être présélectionnée par une URL distincte. | https://developers.google.com/search/docs/appearance/structured-data/product-variants |

→ **Ce que la recherche permet de dire** : la finition (normale, foil) peut être une variante déclarée par
`variant_option`. **Que l'état d'une carte puisse en être une : non trouvé** (pages 6324507 et
product-variants). Deux façons de faire, à trancher par Allan :
1. un produit par exemplaire (id, titre et URL propres, état dans le titre), sans `item_group_id` : on ne
   déclare pas de variante, au risque que Google lise ces produits comme des variantes non groupées ;
2. un groupe par carte et par langue (`item_group_id`), `variant_option` `finish:…` et un nom libre pour
   l'état, sans garantie que Google l'accepte.

**Réglage de la livraison dans Merchant Center** : « Shipping and returns » sous « Products & store », onglet
« Shipping policies », « Add shipping policy » (20 politiques par pays au plus). Coûts possibles : gratuit,
gratuit au-dessus d'un montant, forfait, au poids, par quantité, tables avancées ; le tarif calculé par
transporteur n'existe qu'en Australie, Allemagne, Royaume-Uni et États-Unis. Délais de préparation et de
transport en jours (min, max), heure limite de commande avec fuseau.
Source : https://support.google.com/merchants/answer/6069284?hl=en

**Réglage des retours dans Merchant Center** : même menu, « Return policies », « Add return policy ».
Champs : URL de la politique, pays, retours acceptés (tous, défectueux seulement, aucun), échanges, état
accepté (neuf seulement, ou neuf et légèrement utilisé), délai en jours, mode de retour, frais de
restockage, délai de remboursement. Google peut aussi déduire la politique du site (affichée « For most
items »). La politique doit être claire, lisible sans connexion, et la même sur le site et dans Merchant
Center.
Source : https://support.google.com/merchants/answer/10220642?hl=en

**Mise à jour automatique depuis la page produit** : activée par défaut ; Google met à jour prix, prix
soldé, disponibilité et état d'après les données structurées de la page. « Automations are enabled by
default. »
Source : https://support.google.com/merchants/answer/12157888?hl=en

### 1.d Formats du flux, récupération planifiée, limites

| Constat | Source |
|---|---|
| Fichiers `.txt`, `.xml` ou `.tsv` ; XML en RSS 2.0 ou Atom 1.0 ; « Files can be up to 4 GB in size. » ; `.gz`, `.zip`, `.bz2` acceptés s'ils contiennent un `.txt` ou un `.xml` ; encodage UTF-8 ou UTF-16 ; espace de noms `xmlns:g="http://base.google.com/ns/1.0"`. | https://support.google.com/merchants/answer/12631822?hl=en |
| Récupération planifiée : « Daily, Weekly, or Monthly » ; pas de rythme plus court qu'un jour. URL en `http://`, `https://`, `ftp://` ou `sftp://`. Fichier « less than 4 gigabytes (GB) ». Récupération immédiate : bouton « Update » de l'onglet « Data source setup ». Plusieurs mises à jour par jour : récupération manuelle, envoi de fichier ou Merchant API. | https://support.google.com/merchants/answer/14991445?hl=en |
| Ajout automatique depuis le site : Google lit les données structurées des pages produits, « at least once every 24 hours » ; demande un site vérifié et revendiqué ; si un produit existe aussi dans un flux, Google garde la version envoyée. | https://support.google.com/merchants/answer/12158480?hl=en |
| API : Content API arrêtée (18 août 2026), Merchant API à sa place. | https://developers.google.com/shopping-content/guides/sunset?hl=en |

→ Pour UwUTCG : un flux XML (RSS 2.0) servi par le site à une URL fixe, récupéré chaque jour, plus la mise à
jour automatique par données structurées pour le prix et le stock entre deux récupérations.

### 1.e Ce qui bloque le plus souvent un compte neuf

La page générale sur les problèmes de compte ne les nomme pas : elle distingue avertissement (le compte
continue de diffuser, parfois moins), suspension, et suspension immédiate pour une faute grave (« no warning
is given and the account is suspended immediately »). Un réexamen se demande depuis l'onglet « Needs
attention » et peut prendre jusqu'à 7 jours.
Source : https://support.google.com/merchants/answer/12153802?hl=en

Motifs nommés dans les pages officielles lues :

| Motif | Ce qui le déclenche | Source |
|---|---|---|
| Présentation trompeuse (« Misrepresentation ») | identité ou contact faux, lieu d'activité caché, prix total non affiché (taxes et frais), offres indisponibles, refus de rembourser malgré une politique affichée | https://support.google.com/merchants/answer/6150127?hl=en |
| Boutique à améliorer (« Website needs improvement ») | pas de page À propos, de retours, de livraison ; textes de gabarit ; liens morts | https://support.google.com/merchants/answer/12056511?hl=en |
| Contact manquant | aucune forme de contact visible avant le paiement ; pas de téléphone vérifié ni d'adresse dans Merchant Center | https://support.google.com/merchants/answer/10248173?hl=en |
| Téléphone non vérifié | suspension possible | https://developers.google.com/merchant/storebuilder/online/sections/1_2A_4_phone_verification?hl=en |
| Site non vérifié ou non revendiqué | on ne peut revendiquer qu'une URL vérifiée, et un seul compte la revendique. Correctifs : une des 5 méthodes de vérification, balise HTML dans le `<head>` de l'accueil, revendiquer le domaine sans `www` si un autre compte tient le sous-domaine. L'effet sur les produits n'est pas écrit sur la page. | https://support.google.com/merchants/answer/12159158?hl=en |
| Politique de retour absente | voir 1.a | https://support.google.com/merchants/answer/6363310?hl=en |
| Données produits hors spécification | refus du produit (pas du compte) | https://support.google.com/merchants/answer/12756116?hl=en |
| Disponibilité qui ne concorde pas (page, paiement, données structurées) | « A mismatch in one of these will trigger a product disapproval. » | https://support.google.com/merchants/answer/6324448?hl=en |

Une liste officielle classée par fréquence : **non trouvée** (cherché sur 12153802, sur l'index des règles
6149970 et dans la recherche web ; seuls des articles de tiers et des fils de forum classent les motifs).

### 1.f Pas à pas

1. **Créer le compte** depuis la page de connexion de Merchant Center, avec un compte Google ; dire où l'on
   vend (en ligne), choisir les options de paiement, dire si l'on passe par une plateforme tierce.
   https://support.google.com/merchants/answer/188924?hl=en
2. **Infos d'entreprise** : Settings > Business info > « Edit business details » : nom, adresse
   (celle des mentions légales), contact du service client (URL de la page contact, courriel au nom de
   domaine, téléphone). **Vérifier le téléphone** (appel ou SMS).
   https://support.google.com/merchants/answer/14286818?hl=en · https://support.google.com/merchants/answer/10248173?hl=en
3. **Vérifier puis revendiquer le site.** Méthodes : outil de la plateforme, code reçu par courriel, balise
   HTML sur la page d'accueil ou fichier sur le serveur, Google Tag Manager, Google Analytics, **Search
   Console** (automatique si un utilisateur du compte est déjà propriétaire vérifié dans Search Console). Une
   URL ne peut être revendiquée que par un seul compte.
   https://support.google.com/merchants/answer/11586344?hl=en
4. **Livraison** : Products & store > Shipping and returns > Shipping policies > Add shipping policy (France,
   tarifs, délais, heure limite). https://support.google.com/merchants/answer/6069284?hl=en
5. **Retours** : même menu > Return policies > Add return policy.
   https://support.google.com/merchants/answer/10220642?hl=en
6. **Source de produits** : Products > Add products > fichier par URL, récupération « Daily » à une heure
   choisie ; ou ajout automatique depuis le site.
   https://support.google.com/merchants/answer/14991445?hl=en · https://support.google.com/merchants/answer/12158480?hl=en
7. **Fiches gratuites** : actives par défaut sur un compte neuf ; contrôler la carte « Free listings » sous
   « Marketing methods ». https://support.google.com/merchants/answer/9199328?hl=en
8. **Lier Search Console** (propriétaire Search Console avec droit admin dans Merchant Center).
   https://developers.google.com/search/blog/2023/09/search-console-merchant-center-association?hl=en
9. (Facultatif) **Google Customer Reviews** : voir 4.

---

## 2. Données structurées d'une fiche produit marchande

Sources : https://developers.google.com/search/docs/appearance/structured-data/merchant-listing ·
https://developers.google.com/search/docs/appearance/structured-data/product-snippet

**Fiche marchande ou extrait de produit.** Le rapport « Merchant listings » vaut « For pages where shoppers can
buy products » ; « Product snippets » vaut pour les pages d'avis et les agrégateurs. Seules les pages où
l'on peut acheter sont éligibles : « Only pages where a shopper can purchase a product are eligible for
merchant listing experiences ». La page doit porter sur un seul produit ou ses variantes, pas une liste.

| Type | Obligatoire | Recommandé |
|---|---|---|
| `Product` | `name`, `image` (URL explorables et indexables), `offers` (un `Offer`, pas un `AggregateOffer` : le marchand doit être le vendeur) | `aggregateRating`, `review`, `brand.name`, `description`, `gtin`/`gtin13`, `mpn`, `sku` (sans espace), `color`, `size`, `material`, `pattern`, `audience`, `inProductGroupWithID`, `isVariantOf`, `hasCertification` |
| `Offer` | `price` (> 0 pour une fiche marchande), `priceCurrency` (ISO 4217) | `availability` (une seule valeur parmi BackOrder, Discontinued, InStock, InStoreOnly, LimitedAvailability, OnlineOnly, OutOfStock, PreOrder, PreSale, SoldOut), `itemCondition`, `priceValidUntil` (une date passée peut empêcher l'affichage), `hasMerchantReturnPolicy`, `shippingDetails`, `url`, `validFrom`, `validThrough` |
| `OfferShippingDetails` (facultatif) | s'il est donné : `deliveryTime`, `shippingDestination` (`DefinedRegion` + `addressCountry`), `shippingRate` (`currency` + `value` ou `maxValue` ; 0 = gratuit) | (vide) |
| `MerchantReturnPolicy` sous `Offer` | `applicableCountry`, `returnPolicyCategory` ; `merchantReturnDays` si délai fini | `returnFees`, `returnMethod`, `returnShippingFeesAmount` |

**`itemCondition`** : la page Google liste **NewCondition, RefurbishedCondition, UsedCondition**.
`DamagedCondition` existe dans schema.org mais **n'est pas listée par Google**.
Sources : merchant-listing (ci-dessus) · https://schema.org/OfferItemCondition
→ Carte à l'unité : `https://schema.org/UsedCondition` (même pour un état « Poor », la page montre l'état en
clair). Scellé : `NewCondition`. Toujours la même valeur que `condition` dans le flux.

**Variantes** (`ProductGroup`) : `name` obligatoire ; `productGroupID`, `hasVariant`, `variesBy`.
**Valeurs admises pour `variesBy`** : color, size, suggestedAge, suggestedGender, material, pattern.
**L'état n'en fait pas partie.** Chaque variante doit avoir un ID unique et une URL qui la présélectionne.
Source : https://developers.google.com/search/docs/appearance/structured-data/product-variants

**Politiques au niveau de l'entreprise (`Organization`)** :

| Constat | Source |
|---|---|
| Retours : `MerchantReturnPolicy` sous `Organization` par `hasMerchantReturnPolicy`. Obligatoire : soit `applicableCountry` + `returnPolicyCategory` (+ `merchantReturnDays` si délai fini), soit `merchantReturnLink`. Recommandés : `returnFees`, `returnMethod`, `itemCondition`, `returnPolicyCountry`, `refundType`, `returnLabelSource`, `restockingFee`. Sur une seule page du site, pas sur toutes. | https://developers.google.com/search/docs/appearance/structured-data/return-policy |
| Livraison : `ShippingService` sous `Organization` par `hasShippingService` ; obligatoire : `shippingConditions` ; recommandés : `name`, `description`, `fulfillmentType`, `handlingTime`. Sur une seule page. | https://developers.google.com/search/docs/appearance/structured-data/shipping-policy |
| Annonce du 12 novembre 2025 : « organization-level shipping policy structured data », en complément des politiques de retour au niveau de l'entreprise de l'année précédente ; sous-types conseillés `OnlineStore` ou `LocalBusiness`. | https://developers.google.com/search/blog/2025/11/more-ways-to-share-shipping?hl=en |
| Ordre de priorité, du plus fort au plus faible : réglages par API, réglages Merchant Center ou Search Console, balisage au niveau du produit, balisage au niveau de l'entreprise. Si Search Console et le balisage coexistent, Google ne lit que Search Console. | shipping-policy · return-policy · merchant-listing |
| `Organization` : aucune propriété obligatoire. Recommandées pour un marchand : `address`, `contactPoint`, `email`, `telephone`, `hasMerchantReturnPolicy`, `hasShippingService`, `vatID`, `legalName`, `logo`, `url`, `sameAs`. Sous-type `OnlineStore`. Sur l'accueil ou une page « À propos ». | https://developers.google.com/search/docs/appearance/structured-data/organization |

**Avis (`aggregateRating`, `review`)** :
- La règle des avis « auto-déclarés » vise `LocalBusiness` et `Organization` (« If the entity that's being
  reviewed controls the reviews about itself »), **pas `Product`**.
- Pour tous : « Don't include fake or undisclosed incentivized reviews on your page or in your structured data
  markup. » Les avis balisés doivent être visibles sur la page ; une note moyenne balisée aussi.
- `AggregateRating` : `ratingValue` et `ratingCount` ou `reviewCount`. `Review` : `author` (nom valide),
  `reviewRating.ratingValue`.
Source : https://developers.google.com/search/docs/appearance/structured-data/review-snippet
→ Pour UwUTCG : aucun avis tant qu'il n'y en a pas de vrais. Ne jamais en écrire.

**Fil d'Ariane (`BreadcrumbList`)** : obligatoire `itemListElement`, et pour chaque `ListItem` `position`,
`name`, `item` ; `item` facultatif pour le dernier élément. « This feature is available on desktop in all
regions and languages. »
Source : https://developers.google.com/search/docs/appearance/structured-data/breadcrumb

**Erreurs fréquentes.** La page Google ne publie pas de liste ; sa section de dépannage renvoie au test des
résultats enrichis, au rapport des données non analysables, aux actions manuelles et au délai de nouvelle
exploration. Règles générales qui font perdre l'affichage : balisage d'un contenu invisible, balisage qui ne
reflète pas la page, propriétés obligatoires manquantes (« Items that are missing required properties are
not eligible for rich results »), balisage trompeur (action manuelle).
Sources : merchant-listing (section Troubleshooting) ·
https://developers.google.com/search/docs/appearance/structured-data/sd-policies
Avertissements souvent vus dans Search Console : « Missing field "hasMerchantReturnPolicy" » et « Missing
field "shippingDetails" » (in "offers"). **Source non officielle** (forums Shopify, Yoast, Rank Math) ; ce
sont des avertissements, pas des erreurs. https://yoast.com/help/warning-about-missing-return-policy-info

---

## 3. Search Console et Bing

### 3.1 Google Search Console

| Sujet | Constat | Source |
|---|---|---|
| Plan du site | trois voies : rapport Sitemaps de Search Console, ligne `Sitemap:` dans robots.txt, API Search Console. Limite : « 50MB (uncompressed) or 50,000 URLs » par fichier. `lastmod` lu s'il est exact ; « Google ignores `<priority>` and `<changefreq>` values. » | https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap |
| Ancien « ping » de plan du site | arrêté ; une requête rend une 404 (annonce du 26 juin 2023). | https://developers.google.com/search/blog/2023/06/sitemaps-lastmod-ping |
| Inspection d'URL | état d'indexation, « Test live URL », « Request indexing » ; les rubriques « Merchant listings » et « Product snippet » figurent dans les résultats enrichis détectés. Quotas quotidiens par propriété, chiffres non publiés. | https://support.google.com/webmasters/answer/9012289?hl=en |
| Rapports Shopping | « Merchant opportunities », rapport « Product snippet », rapport « Merchant listing », réglage « Shipping and returns ». Le rapport n'apparaît que si Google trouve le balisage. | https://support.google.com/webmasters/answer/12660034?hl=en |
| Livraison et retours dans Search Console | Settings > Shopping > Shipping and returns. Propriétaire ou utilisateur complet. « Shipping details are automatically approved. » ; « Return policies are manually verified and can take about 10-13 days. » Une politique créée dans Merchant Center n'apparaît pas dans Search Console. | https://support.google.com/webmasters/answer/14907594?hl=en |
| Lien avec Merchant Center | « any Search Console property owner with admin rights to the relevant Merchant Center account » ; ajoute alertes et pistes de croissance au rapport Shopping. | https://developers.google.com/search/blog/2023/09/search-console-merchant-center-association?hl=en |

### 3.2 Bing Webmaster Tools et Microsoft

| Sujet | Constat | Source |
|---|---|---|
| Import depuis Search Console | My Sites > Import, connexion Google, choix des sites ; « The imported sites will be automatically verified ». Sites et plans du site importés ; 100 sites par import, 1000 par compte ; Bing revérifie en se synchronisant avec Search Console. Billet de 2019 mis à jour en juin 2025. | https://blogs.bing.com/webmaster/september-2019/Import-sites-from-Search-Console-to-Bing-Webmaster-Tools |
| IndexNow | protocole pour signaler à des moteurs les URL ajoutées, modifiées ou supprimées : une clé en fichier texte UTF-8 à la racine du site, puis un POST vers `api.indexnow.org`. | https://www.bing.com/indexnow/getstarted |
| IndexNow : moteurs et limites | points d'accès listés : Amazon, Bing, Naver, Seznam.cz, Yandex, Yep ; une soumission « will be shared across all IndexNow-enabled search engines » ; « Submit no more than 10,000 URLs per request. » **Google n'est pas dans la liste.** | https://www.indexnow.org/faq |
| Google et IndexNow | Google avait dit en 2021 qu'il testerait le protocole (citation rapportée par Search Engine Land). **Aucune page Google officielle trouvée** qui dise que Google s'en sert aujourd'hui. | https://searchengineland.com/google-is-testing-the-indexnow-protocol-for-sustainability-375932 (403 à la lecture, titre seul) |
| Fiches gratuites Bing (« Product listings ») | « Product listings show in the Bing shopping tab for free. » Inscription automatique dès qu'une boutique Microsoft Merchant Center a des offres approuvées ; flux par fichier, API ou **import depuis Google Merchant Center** ; clics gratuits. | https://help.ads.microsoft.com/apex/index/3/en-us/60063 |
| Bing Shopping gratuit **en France** | **non trouvé** : la page des marchés renvoyée par l'aide Microsoft (`50873`) ne s'affiche pas (page d'erreur, deux essais) ; le billet de 2020 cité par des tiers ne s'ouvre plus. | https://help.ads.microsoft.com/apex/index/3/en-us/50873 |

---

## 4. Étoiles du magasin (« store ratings »)

| Constat | Source |
|---|---|
| Calcul sur plusieurs sources pondérées : Google Customer Reviews, avis Shopping sur le domaine (partenaires et utilisateurs de Google), mesures issues d'études Google. | https://support.google.com/merchants/answer/190657?hl=en |
| Seuil : « generally needs to collect at least 100 eligible, unique reviews » ; « Google evaluates reviews gathered within a rolling 24-month window » (la section de dépannage de la même page parle de 5 ans : la page se contredit) ; calcul par pays ; avis éligibles = avis après livraison. | idem |
| Affichage : note minimale de 3,5 pour les annonces ; la note s'affiche aussi à côté du nom de la boutique dans les fiches gratuites. | idem |
| Partenaires reconnus (29) : Ausgezeichnet.org, Bazaarvoice, Birdeye, Bizrate Insights, eKomi, Emplifi, Feedaty, Feedback Company, Feefo, KiyOh, Klantenvertellen, Okendo, PowerReviews, ProductReview.com.au, RA Trustvox, Reco.se, Reputation.com, ResellerRatings, Reviews.io, Reevoo, Shopper Approved, ShopVote.de, ShopAuskunft, SmartCustomer, Stamped.io, **Trusted Shops**, **TrustPilot**, **Verified Reviews**, Yotpo. « Avis Vérifiés » et « Société des Avis Garantis » ne figurent pas sous ces noms. | idem |
| « Verified Reviews » est le nom anglais du produit de Skeepers, « Avis Vérifiés » en français : **affirmé par Skeepers, pas par Google**. | https://skeepers.io/us/verified-reviews/ |
| Google Customer Reviews : programme de Merchant Center (Add-ons, signature de l'accord, intégration du module) ; **France dans la liste des pays**. | https://support.google.com/merchants/answer/14628991?hl=en · https://support.google.com/merchants/answer/7124326?hl=en |
| Module à placer sur la page de confirmation de commande, en HTTPS, juste avant `</BODY>` ; champs obligatoires `merchant_id`, `order_id`, `email`, `delivery_country`, `estimated_delivery_date` ; montré à tous les clients après paiement ; enquête envoyée après la date de livraison estimée. | https://support.google.com/merchants/answer/14629205?hl=en |

| Étoiles **des produits** (à ne pas confondre) : « You must have a minimum of 50 reviews across all of your products » ; source mise à jour au moins chaque mois ; avis rattachés par identifiant unique (GTIN, ou marque + MPN) ; envoi par un agrégateur ou dans Merchant Center (Reviews > « Join Product Reviews »). France : la page renvoie à un tableau de pays non lu (**non vérifié**). Une carte à l'unité sans GTIN ni MPN se rattache mal. | https://support.google.com/merchants/answer/14549080?hl=en |

→ Pour UwUTCG : Google Customer Reviews, gratuit, est la voie la moins chère. À 100 avis pour la France sur
24 mois, les étoiles ne viendront pas vite pour une boutique ouverte le 14 décembre 2026.

---

## 5. Non trouvé, ou à vérifier

- Si l'adresse d'entreprise saisie dans Merchant Center est montrée au public : non trouvé (14286818,
  storebuilder, 10248173).
- Règle Google sur une adresse de domiciliation : non trouvé (6150127, 14286818, 10248173).
- Règle Google propre aux cartes à collectionner, aux boosters ou aux produits à contenu aléatoire : non
  trouvé (6150164, 12076889, 6150006, 6149993, 6149970).
- L'état d'une carte comme dimension de variante : non trouvé (6324507 ; `variesBy` ne l'accepte pas ;
  `variant_option` admet des noms libres, l'état n'y est pas évoqué).
- La marque à mettre dans `brand` pour Riftbound : à relever sur l'emballage, je ne l'ai pas cherchée.
- Liste officielle des blocages classés par fréquence : non trouvé (12153802).
- Bing Shopping gratuit en France : non trouvé (page des marchés illisible).
- Usage d'IndexNow par Google : aucune source officielle.
- Étoiles des produits ouvertes à la France : non vérifié (tableau de pays de 14549080 non lu).
- Page lue par résumé seulement, à relire avant de s'y fier mot pour mot : 14286818 (adresse « où
  l'entreprise est enregistrée »).
