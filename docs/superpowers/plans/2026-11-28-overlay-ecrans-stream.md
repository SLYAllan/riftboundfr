# Écrans de stream (casters, decklist, metagame) : plan d'implémentation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal :** trois nouvelles sources OBS (plaques des casters, decklist d'un joueur, metagame du tournoi), animées et calquées sur le stream officiel du RC Europe, chacune avec son décor et son gabarit PSD, pilotées depuis le tableau de bord de l'overlay.

**Architecture :** un lien par écran sous `/overlay/<jeton>/…`, qui lit l'état de l'overlay (`useOverlayPoll`) comme le match. Les règles (grille, comptage, lecture de l'API UVS) sont des fonctions pures de `src/lib/`, testées. Deux routes serveur résolvent ce que le navigateur ne peut pas faire seul : les cartes d'un deck (base) et la relève d'un tournoi UVS (CORS fermé). Les décors suivent le chemin existant : géométrie dans le code, `npm run gen:decor` sort images et PSD.

**Tech Stack :** Next.js 16 (App Router), React 19, TypeScript strict, Prisma, Vitest (Node, sans DOM), sharp, psd-tools (Python).

**Spec :** `docs/superpowers/specs/2026-11-28-overlay-ecrans-stream-design.md`

## Global Constraints

- Lire `AGENTS.md` avant d'écrire : code en français, commentaires qui disent pourquoi, `kebab-case`, imports `@/`, pas de tiret cadratin dans le texte rendu.
- Toile 1920x1080, mise à l'échelle par `useEchelle` (à sortir de `overlay-full.tsx` vers `src/hooks/use-echelle.ts` à la tâche 3, puis importé par les quatre pages).
- Un champ d'état = trois retouches : type dans `overlay.ts`, normalisation juste en dessous, liste blanche de `overlay-validation.ts`.
- Le tableau de bord écrit par `update(patch)` (file `overlay-envoi.ts`), jamais l'état entier.
- Un `fetch` côté navigateur vérifie `r.ok` puis la forme ; un échec se montre, jamais de `.catch(() => {})`.
- Les cartes passent par `parseDeckCode` puis `resolveDeckCards` ; une carte introuvable va dans `manquantes` et s'affiche.
- Textes : chaque `t("…")` des nouveaux fichiers a sa ligne dans `i18n-en.ts` et `i18n-zh.ts` ; les nouveaux fichiers d'écran et du tableau de bord entrent dans `PAGES` de `src/lib/i18n-zh.test.ts`.
- Ni logo du Regional Championship ni illustration du stream officiel : le logo est `event.logoUrl`, les images sont celles des cartes.
- Porte de chaque palier : `npx vitest run`, `npx eslint src` (0 erreur), `npm run verify`, codes de sortie lus à part (`; echo "EXIT=$?"`).
- Vérification visuelle **dans OBS** (`GetSourceScreenshot`, WebSocket `ws://127.0.0.1:4455`, mot de passe dans `%APPDATA%/obs-studio/plugin_config/obs-websocket/config.json`), contre le serveur de dev local et la base locale, dans une scène créée pour l'essai puis supprimée. **Demander à Allan avant de toucher à OBS.** Ne jamais écrire dans l'état de production.
- Un push ne déploie rien ; ne pas annoncer « en ligne ».

## Review Focus

1. **Un état stocké d'avant ces champs** (sans `ecrans`, sans `deck`) : la normalisation donne les valeurs par défaut et la première sauvegarde passe la validation. Test à la tâche 1.
2. **Un tournoi UVS sans decks déposés** (toutes les Légendes à `null`) : l'écran montre « N joueurs, N Légendes inconnues », aucune part en `NaN`. Test à la tâche 8.
3. **Une carte collée qui n'existe pas en base** : elle reste dans la grille avec son nom, et dans `manquantes`. Test à la tâche 5.
4. **Une ligne de caster laissée vide** : pas de plaque vide à l'écran. Test à la tâche 2 (`positionsPlaques` reçoit la liste filtrée par `castersAffiches`).
5. **« Nouveau lien » change le jeton** : les adresses des trois nouveaux décors suivent (`recalerMedias`). Test à la tâche 1.

---

## Palier 1 : les casters

### Task 1 : l'état des trois écrans

**Files :**
- Modify : `src/lib/overlay.ts`, `src/lib/overlay-validation.ts`
- Test : `src/lib/overlay.test.ts`, `src/lib/overlay-validation.test.ts`

**Interfaces :**
- Produces :
  - `OverlayPlayer.deck?: string` (texte collé, ≤ `DECK_MAX = 4000`).
  - `interface Caster { nom: string; detail: string }`, `CASTERS_MAX = 4`, `CASTER_TEXTE_MAX = 60`.
  - `interface LigneManuelle { legende: string; joueurs: number }`, `MANUEL_MAX = 64`.
  - `OverlayStateData.ecrans: { casters: { visible: boolean; liste: Caster[] }; metagame: { titre: string; lienTournoi: string; coupe: number; manuel: LigneManuelle[] } }`.
  - `GenreMedia` gagne `"fondDecklist" | "fondMetagame" | "plaqueCaster"`, avec `CLE_URL_MEDIA` → `fondDecklistUrl`, `fondMetagameUrl`, `plaqueCasterUrl` (dans `event`, comme les autres décors), `COTE_MAX_MEDIA` 1920 / 1920 / 1024, `TAILLE_MAX_MEDIA` `DECOR_MAX` pour les trois.
  - `castersAffiches(liste: Caster[]): Caster[]` : garde les casters dont `nom.trim()` n'est pas vide.

- [ ] **Step 1 : écrire les tests qui échouent**

Dans `overlay.test.ts` :
```ts
it("donne les écrans par défaut à un état d'avant ces champs", () => {
  const s = applyStateUpdate({ ...defaultOverlayState(), ecrans: undefined } as never, {});
  expect(s.ecrans).toEqual({ casters: { visible: false, liste: [] }, metagame: { titre: "METAGAME", lienTournoi: "", coupe: 0, manuel: [] } });
  expect(s.players[0].deck).toBe("");
  expect(validerPatchOverlay(JSON.parse(JSON.stringify(s))).ok).toBe(true);
});
it("borne les casters, le deck et la saisie à la main", () => {
  const s = applyStateUpdate(defaultOverlayState(), { players: [{ deck: "x".repeat(5000) }, {}], ecrans: { casters: { visible: true, liste: Array(6).fill({ nom: "a", detail: "" }) }, metagame: { manuel: [{ legende: "Riven, The Exile", joueurs: -3 }] } } } as never);
  expect(s.players[0].deck).toHaveLength(4000);
  expect(s.ecrans.casters.liste).toHaveLength(4);
  expect(s.ecrans.metagame.manuel[0].joueurs).toBe(0);
});
it("fusionne deux patchs d'écrans sans perdre l'autre écran", () => {
  const f = fusionnerPatchs({ ecrans: { casters: { visible: true, liste: [] } } } as never, { ecrans: { metagame: { titre: "T" } } } as never);
  expect(f.ecrans).toEqual({ casters: { visible: true, liste: [] }, metagame: { titre: "T" } });
});
it("recale les nouveaux décors sur le nouveau jeton", () => {
  const e = recalerMedias({ ...defaultOverlayState().event, plaqueCasterUrl: "/api/overlay/ancien/media/plaqueCaster?v=1" }, "ancien", "neuf");
  expect(e.plaqueCasterUrl).toBe("/api/overlay/neuf/media/plaqueCaster?v=1");
});
it("ne garde que les casters nommés", () => {
  expect(castersAffiches([{ nom: " ", detail: "x" }, { nom: "Burts", detail: "" }])).toEqual([{ nom: "Burts", detail: "" }]);
});
```
Dans `overlay-validation.test.ts` : un patch `{ ecrans: { casters: { visible: true, liste: [{ nom: "Burts", detail: "@burts" }] } } }` passe ; `{ ecrans: { inconnu: 1 } }`, cinq casters, un `nom` de 61 caractères, `players: [{ deck: "x".repeat(4001) }]` et `coupe: 513` sont refusés.

- [ ] **Step 2 : lancer et voir échouer**

Run : `npx vitest run src/lib/overlay.test.ts src/lib/overlay-validation.test.ts`
Expected : FAIL (`castersAffiches` non exporté, `ecrans` absent).

- [ ] **Step 3 : implémenter**

`overlay.ts` : types et constantes ci-dessus ; `defaultOverlayState` et `emptyPlayer` portent les défauts du test ; `normaliserJoueur` lit `deck` par `texte(p.deck, DECK_MAX)` ; nouvelle `normaliserEcrans(v: unknown): OverlayStateData["ecrans"]` (casters coupés à 4, textes à 60, `titre` vide → `"METAGAME"`, `coupe` entier 0 à 512, `joueurs` entier 0 à 10 000, lignes sans `legende` retirées, 64 lignes au plus) ; `applyStateUpdate` appelle `normaliserEcrans({ ...base?.ecrans, ...patch.ecrans })` (un patch remplace `casters` ou `metagame` en entier) ; `fusionnerPatchs` fusionne `ecrans` d'un niveau, comme `event` ; `normaliserEvent` lit les trois nouvelles adresses.
`overlay-validation.ts` : `ecrans` entre dans les champs de premier niveau, `deck` dans ceux du joueur (`chaine(…, DECK_MAX)`), une `validerEcrans` reprend les bornes de `normaliserEcrans`. Le compagnon ne gagne rien (`CHAMPS_COMPAGNON` inchangé).

- [ ] **Step 4 : lancer et voir passer**

Run : `npx vitest run src/lib/`
Expected : PASS, y compris les tests existants de l'overlay et du compagnon.

- [ ] **Step 5 : commit**

```bash
git add src/lib/overlay.ts src/lib/overlay-validation.ts src/lib/overlay.test.ts src/lib/overlay-validation.test.ts
git commit -m "overlay: l'état porte les écrans du stream et la decklist de chaque joueur"
```

### Task 2 : décor et gabarit de la plaque des casters

**Files :**
- Create : `src/lib/overlay-ecrans-decor.ts`, `src/lib/overlay-ecrans-decor.test.ts`
- Modify : `scripts/gen-decor-overlay.mts`, `scripts/gen-gabarit-psd.py`, `src/lib/overlay-decor-empreinte.ts`, `package.json` (rien si `gen:decor` suffit)
- Generated : `public/stream/plaque_caster.webp`, `public/stream/gabarit_caster.psd`, `src/lib/overlay-decor.empreinte.json`

**Interfaces :**
- Consumes : `Caster`, `castersAffiches` (tâche 1).
- Produces :
  - `PLAQUE_CASTER = { largeur, hauteur, texte: Case, logo: Case }` (`Case = { left; top; width; height }`, relatif à la plaque), `RANGEE_CASTERS = { bas, ecart }` (distance au bas de la toile, écart entre plaques). Valeurs de départ relevées sur le jour 1, 1270 s (spec, « Références ») ; les mesurer sur une capture 1920x1080 de ce moment.
  - `positionsPlaques(n: number): { left: number; top: number }[]` : rangée centrée sur 1920, `n` de 0 à `CASTERS_MAX`.
  - `svgPlaqueCaster(): string` (plaque blanche, texte bleu nuit, losange sombre du logo dessiné dans la plaque), `reperesPlaqueCaster(): string` (cases texte et logo en contour, pour le gabarit).
  - `sourcesDecorEcrans(): Record<string, { svg: string; largeur: number; hauteur: number }>` : ici `{ plaque_caster }` ; les tâches 6 et 10 y ajoutent `decor_decklist` et `decor_metagame` en 1920x1080.

- [ ] **Step 1 : tests qui échouent**

```ts
it("centre la rangée de plaques", () => {
  const p = positionsPlaques(3);
  const droite = p[2].left + PLAQUE_CASTER.largeur;
  expect(p[0].left).toBeCloseTo(1920 - droite);
  expect(p.every((x) => x.top === 1080 - RANGEE_CASTERS.bas - PLAQUE_CASTER.hauteur)).toBe(true);
});
it("ne pose aucune plaque sans caster", () => expect(positionsPlaques(0)).toEqual([]));
it("tient quatre plaques dans la toile", () => {
  const p = positionsPlaques(4);
  expect(p[0].left).toBeGreaterThanOrEqual(0);
  expect(p[3].left + PLAQUE_CASTER.largeur).toBeLessThanOrEqual(1920);
});
```
Run : `npx vitest run src/lib/overlay-ecrans-decor.test.ts` → FAIL.

- [ ] **Step 2 : implémenter `overlay-ecrans-decor.ts`**, module sans `node:` (le navigateur l'importe), sur le modèle de `overlay-decor.ts`. Run le test → PASS.

- [ ] **Step 3 : brancher la génération**

`gen-decor-overlay.mts` écrit chaque entrée de `sourcesDecorEcrans()` à sa taille dans `public/stream/<nom>.webp` et en PNG dans le cache des calques, plus `reperes_<nom>.png`. `gen-gabarit-psd.py` écrit `gabarit_caster.psd` (à la taille de la plaque) : calque de fond nommé `<- REPLACE THIS PLATE`, calque caché `Guide: text and logo (keep hidden)`, même contrôle de relecture (`ecart`, sortie 1 au-delà de 200 pixels). `empreinteDecor` hache aussi `sourcesDecorEcrans()`.

- [ ] **Step 4 : générer et vérifier**

Run : `python -c "import psd_tools"; echo "EXIT=$?"` (sinon `pip install psd-tools`), puis `npm run gen:decor; echo "EXIT=$?"` puis `npx vitest run src/lib/overlay-decor.test.ts`.
Expected : `EXIT=0` deux fois, les décors du match inchangés (`git diff --stat public/stream` ne montre que les nouveaux fichiers et l'empreinte), test vert.

- [ ] **Step 5 : commit** — `overlay: décor et gabarit de la plaque des casters`

### Task 3 : la page des casters et son animation

**Files :**
- Create : `src/hooks/use-echelle.ts`, `src/hooks/use-entree-obs.ts`, `src/app/overlay/[token]/casters/page.tsx`, `src/app/overlay/[token]/casters/casters.tsx`, `src/app/overlay/[token]/ecrans.module.css`
- Modify : `src/app/overlay/[token]/overlay-full.tsx` (importe `useEchelle` au lieu de le définir)

**Interfaces :**
- Consumes : `ecrans.casters`, `castersAffiches`, `positionsPlaques`, `PLAQUE_CASTER`, `event.logoUrl`, `event.plaqueCasterUrl`.
- Produces :
  - `useEchelle(): void` (déplacé tel quel).
  - `useEntreeObs(): number` : 0 au montage, +1 à chaque `obsSourceActiveChanged` reçu avec `active === true` (événement de `window`, `detail.active`). Sert de `key` React pour rejouer une entrée. Hors d'OBS, l'événement n'arrive jamais : l'entrée se joue au montage.
  - `ecrans.module.css` : `.plaque` (entrée : montée de 24 px et fondu, 300 ms, `animation-delay: calc(var(--i) * 80ms)`), `.plaqueSort` (l'inverse), et les classes des tâches 6 et 10.

- [ ] **Step 1 :** déplacer `useEchelle` dans `src/hooks/use-echelle.ts`, l'importer dans `overlay-full.tsx`. Run : `npx tsc --noEmit; echo "EXIT=$?"` → `EXIT=0`.
- [ ] **Step 2 :** écrire `useEntreeObs`, `page.tsx` (même forme que `src/app/overlay/[token]/page.tsx`, `dynamic = "force-dynamic"`) et `casters.tsx` : `styles.root` de `overlay.module.css` pour la toile et la police, une plaque par `castersAffiches(liste)` à `positionsPlaques(n)`, nom en capitales dans `FitText`, détail en dessous s'il existe, logo dans la première plaque si `event.logoUrl`. `visible` faux : les plaques restent montées en `.plaqueSort` le temps de sortir, puis disparaissent. Le décor de plaque : `event.plaqueCasterUrl` sinon `/stream/plaque_caster.webp`, avec le même repli `onError` que le décor du match.
- [ ] **Step 3 :** `npm run dev`, ouvrir `http://localhost:3000/overlay/<jeton local>/casters` avec un état local qui porte deux casters visibles. Expected : deux plaques centrées en bas, entrée en cascade ; passer `visible` à faux par l'API locale → sortie inverse.
- [ ] **Step 4 : commit** — `overlay: plaques des casters, une source OBS à part`

### Task 4 : tableau de bord, casters, et sortie du palier

**Files :**
- Create : `src/app/profil/overlay/ecrans-stream.tsx`
- Modify : `src/app/profil/overlay/overlay-dashboard.tsx`, `src/lib/i18n-en.ts`, `src/lib/i18n-zh.ts`, `src/lib/i18n-zh.test.ts`, `HANDOFF.md`

**Interfaces :**
- Consumes : `update(patch: PatchOverlay)`, `envoyerMedia(genre)`, `retirerMedia(genre)`, `envoi`, `erreurMedia` du tableau de bord ; `useLien`.
- Produces : `EcransStream(props: { state: OverlayStateData; update: (p: PatchOverlay) => void; token: string; urlOverlay: string; envoyerMedia: (g: GenreMedia, f: File) => Promise<void>; retirerMedia: (g: GenreMedia) => Promise<void>; envoi: GenreMedia | null; legendes: LegendeOverlay[] })`. `urlOverlay` = l'`overlayUrl` déjà calculé (`${origin}${lien(`/overlay/${token}`)}`), les liens d'écran en dérivent (`${urlOverlay}/casters`).

- [ ] **Step 1 :** section « Écrans du stream » montée sous les réglages existants. Bloc Casters : lien OBS à copier, quatre lignes nom + détail (`maxLength` 60), bouton « Afficher » / « Masquer » (écrit `ecrans.casters` en entier), gabarit `/stream/gabarit_caster.psd` à télécharger, envoi et retrait de `plaqueCaster`, avec l'erreur d'envoi à côté. Rappel OBS en une ligne : source navigateur 1920x1080.
- [ ] **Step 2 :** traductions anglaises et chinoises de chaque `t("…")` neuf ; ajouter `ecrans-stream.tsx` et `casters/casters.tsx` à `PAGES`. Run : `npx vitest run src/lib/i18n-zh.test.ts` → PASS.
- [ ] **Step 3 : porte.** `npx vitest run; echo "EXIT=$?"`, `npx eslint src; echo "EXIT=$?"`, `npm run verify; echo "EXIT=$?"` → trois `EXIT=0` (avertissements de lint tolérés, aucune erreur).
- [ ] **Step 4 : OBS.** Avec l'accord d'Allan : scène d'essai, source navigateur 1920x1080 sur `http://localhost:3000/overlay/<jeton local>/casters`, captures `GetSourceScreenshot` plaques montrées et masquées, avec 1 et 4 casters, un nom de 40 caractères. Supprimer la scène. Montrer les captures à Allan.
- [ ] **Step 5 :** `HANDOFF.md` : ce qui est fait, ce qui reste (paliers 2 et 3), la commande qui le prouve. Commit `overlay: le tableau de bord pilote les plaques des casters`, puis `git push` après accord d'Allan.

## Palier 2 : la decklist

### Task 5 : les règles de la decklist

**Files :**
- Create : `src/lib/overlay-decklist.ts`, `src/lib/overlay-decklist.test.ts`

**Interfaces :**
- Consumes : `ParsedDeckEntry` (`src/lib/deck-code.ts`), `normalizeCardName` (`src/lib/card-printing.ts`).
- Produces :
  - `interface CarteEcran { nom: string; image: string | null; quantite: number; energie: number | null }`
  - `interface Decklist { legende: CarteEcran | null; champion: CarteEcran | null; cartes: CarteEcran[]; runes: CarteEcran[]; manquantes: string[] }`
  - `composerDecklist(entrees: ParsedDeckEntry[], trouver: (nom: string) => { nom: string; image: string | null; energie: number | null } | null): Decklist` : sections `legend`, `champion`, `main`, `rune` ; `battlefield` et `side` ignorées ; doublons d'un même nom additionnés ; une carte introuvable garde son nom, `image: null`, et entre dans `manquantes`. `cartes` triées par énergie croissante puis par nom (à recaler sur l'ordre des captures officielles si elles en montrent un autre).
  - `grilleDecklist(n: number): { colonnes: number; rangees: number }` : `n ≤ 27` → `{ 9, 3 }` ; au-delà `colonnes = min(12, ceil(n / 3))`, `rangees = ceil(n / colonnes)`.
  - `deckColleAuJoueur(deck: string, legendName: string): boolean` : vrai si le deck n'a pas de Légende ou si `normalizeCardName` des deux est égal.

- [ ] **Step 1 : tests qui échouent**
```ts
it("garde une carte introuvable, avec son nom, et la signale", () => {
  const d = composerDecklist([{ quantity: 3, name: "Carte Fantôme", section: "main" }], () => null);
  expect(d.cartes).toEqual([{ nom: "Carte Fantôme", image: null, quantite: 3, energie: null }]);
  expect(d.manquantes).toEqual(["Carte Fantôme"]);
});
it("additionne les doublons et laisse champs de bataille et réserve", () => { /* deux lignes main du même nom (2 + 1) → quantite 3 ; une ligne battlefield et une side → absentes */ });
it("range les cartes par énergie puis par nom", () => { /* énergies 3, 1, 1 (noms B, C, A) → A, C, B */ });
it.each([[23, 9, 3], [27, 9, 3], [30, 10, 3], [40, 12, 4]])("grille de %i cartes", (n, c, r) => expect(grilleDecklist(n)).toEqual({ colonnes: c, rangees: r }));
it("repère un deck resté du match d'avant", () => {
  expect(deckColleAuJoueur("Legend:\n1 Kennen, Heart of the Tempest", "Riven, The Exile")).toBe(false);
  expect(deckColleAuJoueur("Legend:\n1 Kai'Sa, Daughter of the Void", "Kaisa, Daughter of the Void")).toBe(true);
});
```
Run : `npx vitest run src/lib/overlay-decklist.test.ts` → FAIL.
- [ ] **Step 2 :** implémenter. Run → PASS.
- [ ] **Step 3 : commit** — `overlay: règles de l'écran decklist`

### Task 6 : route, décor et page de la decklist

**Files :**
- Create : `src/app/api/overlay/[token]/decklist/route.ts`, `src/app/overlay/[token]/decklist/page.tsx`, `src/app/overlay/[token]/decklist/decklist.tsx`
- Modify : `src/lib/overlay-ecrans-decor.ts` (+ test), `scripts/gen-gabarit-psd.py`, `src/app/overlay/[token]/ecrans.module.css`
- Generated : `public/stream/decor_decklist.webp`, `public/stream/gabarit_decklist.psd`, empreinte

**Interfaces :**
- Consumes : `getStateByToken`, `parseDeckCode`, `resolveDeckCards`, `findCard`, `imageChinoise`, `composerDecklist`, `grilleDecklist`, `useEntreeObs`, `useEchelle`.
- Produces :
  - `GET /api/overlay/<jeton>/decklist?joueur=1|2[&langue=zh]` → `{ pseudo: string } & Decklist`, `Cache-Control: no-store` ; 404 `{ error }` si le jeton est inconnu, 400 si `joueur` n'est ni 1 ni 2. `trouver` passe par `findCard` sur la carte de `resolveDeckCards` ; sous `langue=zh`, `imageChinoise(riftboundId) ?? imageUrl`.
  - `CASES_DECKLIST = { etiquette, titre, legende, champion, grille }` en 1920x1080, mesurées sur le Top 8, 1980 à 2120 s ; `svgDecorDecklist()` (fond clair blanc bleuté, traînées claires, sans illustration) ajouté à `sourcesDecorEcrans()` sous `decor_decklist` ; repères des cases pour le gabarit.
  - `.carteEntree` (fondu + montée de 12 px, 250 ms, `calc(var(--i) * 40ms)`), `.titreEntree` (glisse depuis la gauche, 400 ms), `.fondEntree` (fondu 300 ms), `.legendeEntree` (grandit en place) dans `ecrans.module.css`.

- [ ] **Step 1 :** test de géométrie dans `overlay-ecrans-decor.test.ts` : la grille 9x3 de `grilleDecklist(27)` tient dans `CASES_DECKLIST.grille` avec la pastille de quantité sous chaque carte (cartes au format 63x88, hauteur de pastille comprise). FAIL, puis implémenter, PASS.
- [ ] **Step 2 :** la route. Vérifier à la main : `curl "http://localhost:3000/api/overlay/<jeton local>/decklist?joueur=1"` avec un deck connu dans l'état local → JSON avec 20 à 27 cartes, `manquantes: []` ; avec une ligne inventée → elle sort dans `manquantes`.
- [ ] **Step 3 :** la page. Relit l'état (`useOverlayPoll`), refait la requête de la route quand `players[i].deck` change (requête en cours annulée, comme `use-listes-overlay`). Décor : `event.fondDecklistUrl` sinon `/stream/decor_decklist.webp`. Étiquette « DECKLIST » (`t`) + nom de la Légende, pseudo en titre (`FitText`), Légende et champion à gauche, grille de `grilleDecklist(n)` avec cartes puis runes, quantité dans une pastille sous chaque carte, carte sans image = cadre avec son nom. La clé React de l'entrée = `${useEntreeObs()}-${deck}` : tout se rejoue à l'antenne et au changement de deck. Deck vide : le fond seul, sans grille.
- [ ] **Step 4 :** générer (`npm run gen:decor; echo "EXIT=$?"`) et vérifier dans le navigateur local : entrée finie en moins de 2 s, 23 cartes sur 3 rangées, un deck de 40 cartes différentes tient sans rien couper.
- [ ] **Step 5 : commit** — `overlay: écran decklist, animé, une source par joueur`

### Task 7 : tableau de bord, decklist, et sortie du palier

**Files :**
- Modify : `src/app/profil/overlay/ecrans-stream.tsx`, `src/app/profil/overlay/overlay-dashboard.tsx`, `AGENTS.md`, `src/lib/i18n-en.ts`, `src/lib/i18n-zh.ts`, `src/lib/i18n-zh.test.ts`, `HANDOFF.md`

- [ ] **Step 1 :** le bouton « Charger » de « Cartes à l'écran » écrit aussi `players[i].deck` (`setPlayer(i, { deck: brouillonDeck[i] })`), et « Vider les decklists » le vide.
- [ ] **Step 2 :** bloc Decklist dans `EcransStream` : deux liens OBS (`/decklist?joueur=1`, `?joueur=2`), gabarit et envoi de `fondDecklist`, puis pour chaque joueur la Légende lue, le nombre de cartes trouvées et les manquantes (requête à la route de la tâche 6, `r.ok` et forme vérifiés, « Réessayer » en cas d'échec), et l'alerte `deckColleAuJoueur` faux : « Ce deck n'est pas celui de la Légende du joueur ».
- [ ] **Step 3 :** `AGENTS.md`, section « Vérifier, jamais deviner », sous « Images de deck » : l'écran decklist de l'overlay (`/overlay/<jeton>/decklist`) est la seule exception, acceptée par Allan le 28 novembre 2026, parce qu'OBS demande une page animée ; tout autre visuel de deck reste `/api/decklist-image`. Ajouter `overlay-decklist.ts` et `overlay-ecrans-decor.ts` à « Où vit la logique métier ».
- [ ] **Step 4 : porte** (comme la tâche 4, step 3) **et OBS** (comme la tâche 4, step 4) : decklist du joueur 1 et du joueur 2, un deck avec une carte manquante, une capture à mi-animation et une à la fin.
- [ ] **Step 5 :** `HANDOFF.md`, commit `overlay: le tableau de bord pilote les decklists du stream`, push après accord d'Allan.

## Palier 3 : le metagame

### Task 8 : lire un tournoi UVS et compter

**Files :**
- Create : `src/lib/overlay-metagame.ts`, `src/lib/overlay-metagame.test.ts`

**Interfaces :**
- Produces :
  - `idTournoiUvs(lien: string): number | null` : accepte `https://locator.riftbound.uvsgames.com/events/1227032`, avec ou sans chemin ni requête après l'identifiant, et un nombre seul ; tout le reste → `null`.
  - `lireTournoiUvs(evenement: unknown): { rondeChamp: number; rondeClassement: number | null; coupe: number }` : `rondeChamp` = l'`id` de la ronde de plus petit `round_number` des phases `round_type === "SWISS"` ; `rondeClassement` = l'`id` de la dernière ronde suisse si son `status === "COMPLETE"`, sinon `null` ; `coupe` = `top_cut_size` (0 si absent). Lève `Error("Réponse du tournoi inattendue")` si `tournament_phases` manque ou n'a pas de ronde suisse.
  - `lireJoueursRonde(pages: unknown[]): { id: number; legende: string | null }[]` : depuis les pages de `matches/paginated`, chaque `player_match_relationships[].user_event_status` → `{ id, legende: deck_defining_card?.name ?? null }`, sans doublon d'`id` (les byes n'ont qu'un joueur).
  - `lireClassement(pages: unknown[]): { id: number; rang: number }[]` : depuis `standings/paginated`, `user_event_status.id` et `rank`.
  - `interface LigneMetagame { legende: string; joueurs: number; part: number; conversion: number | null }`
  - `compterMetagame(champ: { id: number; legende: string | null }[], classement: { id: number; rang: number }[] | null, coupe: number): { lignes: LigneMetagame[]; total: number; inconnues: number }` : règles de la spec (« Ce qu'on compte ») ; `part` sur les joueurs connus, 0 s'il n'y en a aucun ; `conversion` `null` si `classement` est `null` ou `coupe` vaut 0 ; lignes triées par joueurs décroissants puis par nom.
  - `metagameManuel(lignes: LigneManuelle[]): { lignes: LigneMetagame[]; total: number; inconnues: 0 }`.

- [ ] **Step 1 : tests qui échouent**, avec des objets écrits dans le test, à la forme relevée le 28 novembre (event 1227032) :
```ts
it("lit l'identifiant d'un lien du locator", () => {
  expect(idTournoiUvs("https://locator.riftbound.uvsgames.com/events/1227032")).toBe(1227032);
  expect(idTournoiUvs("https://locator.riftbound.uvsgames.com/events/1227032/standings?x=1")).toBe(1227032);
  expect(idTournoiUvs("1227032")).toBe(1227032);
  expect(idTournoiUvs("https://exemple.fr/events/12")).toBeNull();
});
it("prend la première ronde suisse pour le champ, la dernière terminée pour le classement", () => { /* phases SWISS rondes 1..3 (3 COMPLETE) + RANKED_SINGLE_ELIMINATION rondes 4..6 → rondeChamp = id ronde 1, rondeClassement = id ronde 3, coupe = top_cut_size */ });
it("ne lit pas le classement tant que les rondes suisses ne sont pas finies", () => { /* ronde 3 IN_PROGRESS → rondeClassement null */ });
it("compte un bye une seule fois", () => { /* une page : un match à 2 joueurs, un bye à 1 joueur → 3 joueurs */ });
it("ne rend jamais NaN quand aucune Légende n'est connue", () => {
  const m = compterMetagame([{ id: 1, legende: null }, { id: 2, legende: null }], null, 8);
  expect(m).toEqual({ lignes: [], total: 2, inconnues: 2 });
});
it("calcule la part sur les connus et la conversion sur la coupe", () => {
  const champ = [{ id: 1, legende: "Riven, The Exile" }, { id: 2, legende: "Riven, The Exile" }, { id: 3, legende: "Kennen, Heart of the Tempest" }, { id: 4, legende: null }];
  const m = compterMetagame(champ, [{ id: 1, rang: 1 }, { id: 3, rang: 2 }, { id: 2, rang: 3 }], 2);
  expect(m.lignes[0]).toEqual({ legende: "Riven, The Exile", joueurs: 2, part: 2 / 3, conversion: 0.5 });
  expect(m.lignes[1].conversion).toBe(1);
  expect(m.inconnues).toBe(1);
});
it("refuse une réponse sans phase", () => expect(() => lireTournoiUvs({ id: 1 })).toThrow("Réponse du tournoi inattendue"));
```
Run : `npx vitest run src/lib/overlay-metagame.test.ts` → FAIL.
- [ ] **Step 2 :** implémenter. Run → PASS.
- [ ] **Step 3 : commit** — `overlay: compter les Légendes d'un tournoi UVS`

### Task 9 : la relève serveur et sa route

**Files :**
- Create : `src/lib/overlay-metagame-serveur.ts`, `src/app/api/overlay/[token]/metagame/route.ts`

**Interfaces :**
- Consumes : tout ce que produit la tâche 8 ; `getStateByToken` ; `resolveDeckCards` (portraits).
- Produces :
  - `releverTournoiUvs(id: number): Promise<{ champ; classement; coupe }>` : base `https://api.cloudflare.riftbound.uvsgames.com/hydraproxy/api/v2/`, `events/<id>/`, puis les pages de `tournament-rounds/<rondeChamp>/matches/paginated/?page=N&page_size=100` et, si `rondeClassement`, de `…/standings/paginated/` (suivre `next` jusqu'à `null`, 40 pages au plus) ; en-tête `User-Agent: riftboundfrance-overlay` ; `r.ok` faux ou corps non JSON → `Error` au message en français avec le code HTTP. Mémoire de 60 s par `id` ; le dernier relevé réussi reste gardé pour la panne.
  - `GET /api/overlay/<jeton>/metagame` → `{ titre: string; source: "uvs" | "manuel"; lignes: (LigneMetagame & { image: string | null })[]; total: number; inconnues: number; coupe: number; releveLe: string | null; erreur: string | null }`, `no-store`. `coupe` = `ecrans.metagame.coupe` s'il vaut plus de 0, sinon celle du tournoi. Sans lien : la saisie à la main. Lien et relève en échec : le dernier relevé réussi avec `erreur`, sinon la saisie à la main avec `erreur`. `image` = l'illustration de la carte Légende en base (`imageUrl`), `null` si introuvable.

- [ ] **Step 1 :** écrire le module et la route.
- [ ] **Step 2 :** en local, lien du RC Europe dans l'état local : `curl "http://localhost:3000/api/overlay/<jeton local>/metagame"` → `source: "uvs"`, `total: 316` ou proche, Riven en tête à environ 40 %, conversions présentes ; un second appel dans la minute ne refait aucune requête UVS (journal du serveur de dev) ; lien vers un identifiant faux → `erreur` remplie et saisie à la main rendue.
- [ ] **Step 3 : la relève depuis le serveur.** Demander à Allan l'accord pour `ssh` sur le serveur de production, puis y lancer une seule requête `curl -s -o /dev/null -w "%{http_code}" -A riftboundfrance-overlay "https://api.cloudflare.riftbound.uvsgames.com/hydraproxy/api/v2/events/1227032/"`. 200 : la relève automatique tient. Autre code ou défi Cloudflare : le dire à Allan ; le tableau de bord présentera alors la saisie à la main comme la voie normale, et le lien comme un essai.
- [ ] **Step 4 : commit** — `overlay: relève du metagame depuis le tournoi UVS, saisie à la main en secours`

### Task 10 : décor et page du metagame

**Files :**
- Create : `src/app/overlay/[token]/metagame/page.tsx`, `src/app/overlay/[token]/metagame/metagame.tsx`
- Modify : `src/lib/overlay-ecrans-decor.ts` (+ test), `scripts/gen-gabarit-psd.py`, `src/app/overlay/[token]/ecrans.module.css`
- Generated : `public/stream/decor_metagame.webp`, `public/stream/gabarit_metagame.psd`, empreinte

**Interfaces :**
- Produces :
  - `CASES_METAGAME = { titre, colonnes, total }` mesurées sur le jour 2, 2340 à 2420 s ; `colonnesMetagame(n: number): Case[]` : `n` de 1 à 6 colonnes, resserrées au centre de `CASES_METAGAME.colonnes` ; `svgDecorMetagame()` dans `sourcesDecorEcrans()` sous `decor_metagame`.
  - `.colonneEntree` (montée, `calc(var(--i) * 80ms)`), `.titreDescend` dans `ecrans.module.css`.

- [ ] **Step 1 :** test : `colonnesMetagame(6)` remplit la zone ; `colonnesMetagame(2)` est centré (écart gauche = écart droit à 1 px près) ; aucune colonne ne sort de la zone. FAIL, implémenter, PASS.
- [ ] **Step 2 :** la page : requête à la route toutes les 30 s (une seule en vol), décor `event.fondMetagameUrl` sinon `/stream/decor_metagame.webp`, titre (`ecrans.metagame.titre`), les six premières lignes : nom sur étiquette, portrait (illustration de la carte, cadrée sur le haut), part en grand, joueurs en pastille, conversion si non `null` ; carte du total « N JOUEURS » et, s'il y en a, « N Légendes inconnues ». Entrée rejouée par `useEntreeObs()` ; un changement de chiffres fait glisser les nombres vers leur nouvelle valeur (600 ms, `requestAnimationFrame`) sans rejouer l'entrée. Aucune ligne : le titre et la carte du total seuls.
- [ ] **Step 3 :** `npm run gen:decor; echo "EXIT=$?"`, puis vérification dans le navigateur local avec le RC Europe (6 colonnes) et une saisie à la main de 2 lignes.
- [ ] **Step 4 : commit** — `overlay: écran metagame, animé`

### Task 11 : tableau de bord, metagame, et sortie du palier

**Files :**
- Modify : `src/app/profil/overlay/ecrans-stream.tsx`, `src/lib/i18n-en.ts`, `src/lib/i18n-zh.ts`, `src/lib/i18n-zh.test.ts`, `AGENTS.md`, `HANDOFF.md`

- [ ] **Step 1 :** bloc Metagame : lien OBS, gabarit et envoi de `fondMetagame`, titre, lien du tournoi, taille de la coupe (0 = celle du tournoi), état de la relève lu sur la route (« relevé à 14:32, 128 joueurs, 3 Légendes inconnues », ou l'erreur et l'heure du dernier relevé réussi), bouton « Actualiser », saisie à la main (Légende choisie dans `legendes`, nombre de joueurs, ajouter et retirer une ligne).
- [ ] **Step 2 :** `AGENTS.md` : `overlay-metagame.ts` et la relève UVS dans « Où vit la logique métier » (API non documentée, champ `deck_defining_card`, cache de 60 s, saisie à la main en secours) ; la route dans « API ».
- [ ] **Step 3 : porte et OBS**, comme la tâche 4 : metagame du RC Europe, saisie à la main, entrée à mi-animation et à la fin.
- [ ] **Step 4 :** `HANDOFF.md` (les trois écrans, ce qui reste : TopDeck.gg, les autres écrans de l'officiel), commit `overlay: le tableau de bord pilote le metagame du stream`, push après accord d'Allan.
