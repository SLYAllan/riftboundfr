# Boutique : réglages, gabarit produit, bannière : plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** ranger la page des réglages, fournir un gabarit Photoshop des photos produit, et
poser une bannière réglable en tête de `/boutique`.

**Architecture:** la bannière est une colonne JSON de `ShopSettings`, validée par une
fonction pure de `boutique.ts`, écrite par la route PATCH existante, lue par
`chargerVitrine`. Les visuels (gabarits PSD, bannières fournies) sortent d'un script Python
(PIL + psd-tools), comme les gabarits de l'overlay.

**Tech Stack:** Next 16, Prisma 6, Vitest, Python 3 + Pillow + psd-tools 1.26.

**Spec:** `docs/superpowers/specs/2026-12-07-boutique-reglages-gabarits-bannieres-design.md`

## Global Constraints

- Aucun tiret cadratin dans le texte rendu ; code et commentaires en français.
- Lien de bannière interne seulement : commence par `/`, jamais `//` ni `\`.
- Image de bannière : `/api/boutique/images/<id>` ou `/img/boutique/bannieres/<nom>.<webp|png|jpg>`.
- Titre 80 caractères au plus, texte 160.
- Gabarit produit 1488 × 2078 ; bannières 2560 × 800 ; aucun texte dans les images.
- Base de prod : `ALTER TABLE ... ADD COLUMN IF NOT EXISTS`, jamais `prisma db push`.

## Review Focus

- Bannière en base mal formée (vieille forme, saisie à la main) : la vitrine ne casse pas, elle n'affiche rien. Test : `lireBanniere({})` rend `null`.
- Lien `//site.com` ou `/\site.com` : refusé (redirection ouverte). Test dans Task 1.
- Bannière coupée (`active: false`) : rien sur la vitrine, mais l'admin la garde. Test dans Task 1.
- Quitter la page des réglages avec des changements non enregistrés : la barre le dit avant.
- Mobile 375 px : le titre ne passe pas sur l'image, il est dessous.

---

### Task 1 : validation de la bannière

**Files:** Modify `src/lib/boutique.ts` (fin de fichier) ; Test `src/lib/boutique.test.ts`

**Interfaces — Produces:**
`export interface Banniere { image: string; titre: string; texte: string | null; lien: string; active: boolean }`
`export function lireBanniere(v: unknown): Banniere | null` (null = invalide)
`export const LIMITES_BANNIERE = { titre: 80, texte: 160 }`

- [ ] Tests : forme valide rendue nettoyée (espaces retirés, texte vide → `null`) ; refus de `https://x.fr`, `//x.fr`, `/\x.fr`, `javascript:alert(1)`, lien vide ; image `https://autre.fr/a.png` refusée, `/img/boutique/bannieres/a.webp` et `/api/boutique/images/abc123` acceptées ; titre vide ou de 81 caractères refusé ; `active` non booléen refusé ; `{}` → `null`.
- [ ] `npx vitest run src/lib/boutique.test.ts` : échec attendu.
- [ ] Écrire `lireBanniere`.
- [ ] Tests verts, commit.

### Task 2 : colonne, SQL, API

**Files:** `prisma/schema.prisma` (ShopSettings), `prisma/boutique.sql` (fin), `src/app/api/admin/boutique/reglages/route.ts`

- [ ] `banner Json?` dans `ShopSettings`, avec un commentaire : forme `Banniere` de `boutique.ts`.
- [ ] `boutique.sql` : `ALTER TABLE "ShopSettings" ADD COLUMN IF NOT EXISTS "banner" JSONB;` sous un commentaire daté.
- [ ] Base d'essai : `docker exec riftbound-db psql -U postgres -d riftbound_boutique -c '<ALTER>'`, puis `npx prisma generate`.
- [ ] Route : `"banner" in d` → `null` écrit `Prisma.DbNull`, sinon `lireBanniere`, 400 « Bannière : … » si `null`.
- [ ] `npx tsc --noEmit` sort en 0 ; commit.

### Task 3 : bannière sur la vitrine

**Files:** `src/app/boutique/page.tsx`

- [ ] `function BanniereVitrine({ b }: { b: Banniere })` : lien sur tout le bloc ; mobile image 16:9 puis titre et texte dessous ; `sm:` image 16:5, texte à gauche sur le voile (`bg-gradient-to-r from-canvas`), même survol que les tuiles (voile qui recule, image éclaircie, texte qui monte de 4 px). `<img>` simple : l'image vient de la base ou de `public`.
- [ ] Rendu entre l'en-tête et la recherche, si `lireBanniere(vitrine.reglages.banner)?.active`.
- [ ] `npx tsc --noEmit` ; commit.

### Task 4 : page des réglages

**Files:** Create `src/app/admin/boutique/reglages/formulaire.tsx` ; Modify `src/app/admin/boutique/actions.tsx` (retirer `FormulaireReglages`), `src/app/admin/boutique/reglages/page.tsx`

- [ ] `FormulaireReglages` déplacé et refait : panneaux Ouverture, Vente, Fiches et expédition, Bannière ; puis les jetons (`Jetons`, inchangé) dans le panneau Accès, rendu par la page.
- [ ] `Interrupteur` : `<button role="switch" aria-checked>`, aide d'une ligne.
- [ ] Pays : noms sous le champ par `new Intl.DisplayNames(["fr"], { type: "region" })`, code inconnu signalé.
- [ ] Bannière : choix parmi les visuels fournis (vignettes), ou envoi par `/api/admin/boutique/images` ; titre, texte (compteurs), lien, interrupteur « Affichée » ; aperçu ; bouton « Retirer la bannière » (envoie `banner: null`).
- [ ] Barre collée en bas : « Modifications non enregistrées » quand l'état diffère du chargé, message, bouton ; `beforeunload` tant que c'est vrai.
- [ ] `npx tsc --noEmit`, `npx eslint` sur les fichiers ; commit.

### Task 5 : visuels

**Files:** Create `scripts/gen-visuels-boutique.py` ; sorties `public/img/boutique/gabarits/{gabarit-produit,gabarit-banniere}.{psd,png}`, `public/img/boutique/bannieres/*.webp` ; Modify `src/app/admin/boutique/article/[id]/formulaire-article.tsx` (lien « Télécharger le gabarit »)

- [ ] Gabarit produit : fond `#0b2227`, lueur aqua `#85ced1` douce en haut, ombre au sol, zone produit marquée (calque à remplacer), logo `public/logorbfr.png` en bas, petit.
- [ ] Bannières : fond Nuit, éventail de cartes officielles (CDN Riot, 744 × 1039, téléchargées dans `node_modules/.cache/visuels-boutique`) à droite, gauche sombre pour le texte. Trois visuels, cartes réelles de la base.
- [ ] Gabarit bannière : mêmes calques séparés, plus deux repères (zone de texte du bureau, cadrage mobile 16:9).
- [ ] Le script relit chaque PSD et sort en 1 si son rendu s'écarte de l'image attendue.
- [ ] Lancer le script, regarder chaque image ; commit.

### Task 6 : porte, captures, docs

- [ ] `npm run verify` sort en 0 ; `npx vitest run src/lib/boutique.test.ts src/lib/boutique-vitrine.test.ts` verts ; eslint sans erreur.
- [ ] Captures 1440 puis 375 px, page entière : `/boutique` avec bannière, `/admin/boutique/reglages`.
- [ ] `PROGRESS-BOUTIQUE.md` (demandes du 7 décembre, SQL à passer en prod), `AGENTS.md` (visuels de la boutique → le script), commit.
