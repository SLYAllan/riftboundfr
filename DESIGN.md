---
version: alpha
name: Riftbound France
description: Site communautaire francophone du TCG Riftbound, thème sombre unique. Tiré de src/app/globals.css le 2 décembre 2026 ; les valeurs y restent la source, ce fichier les décrit.
colors:
  canvas: "#1c1c1e"
  surface: "#232328"
  surface-raised: "#2c2c34"
  surface-overlay: "#363640"
  ink: "#f1f5f9"
  ink-secondary: "#94a3b8"
  ink-muted: "#8596ae"
  ink-disabled: "#475569"
  arcane: "#0ea5e9"
  arcane-light: "#38bdf8"
  arcane-dark: "#0284c7"
  gold: "#f59e0b"
  gold-light: "#fbbf24"
  success: "#22c55e"
  error: "#ef4444"
typography:
  display:
    fontFamily: Rubik
    fontSize: 2.25rem
    fontWeight: 700
    lineHeight: 2.5rem
    letterSpacing: -0.02em
  section:
    fontFamily: Plus Jakarta Sans
    fontSize: 1.5rem
    fontWeight: 700
    lineHeight: 2rem
    letterSpacing: -0.01em
  subsection:
    fontFamily: Plus Jakarta Sans
    fontSize: 1.125rem
    fontWeight: 600
    lineHeight: 1.75rem
  body:
    fontFamily: Plus Jakarta Sans
    fontSize: 1rem
    fontWeight: 400
    lineHeight: 1.5rem
  label:
    fontFamily: Plus Jakarta Sans
    fontSize: 0.875rem
    fontWeight: 600
    lineHeight: 1.25rem
  price:
    fontFamily: Rubik
    fontSize: 1.125rem
    fontWeight: 700
    lineHeight: 1.75rem
    fontFeature: tnum
rounded:
  sm: 6px
  md: 8px
  lg: 10px
  card: 12px
  feature: 24px
  pill: 9999px
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 40px
components:
  button-primary:
    backgroundColor: "{colors.arcane}"
    textColor: "{colors.canvas}"
    rounded: "{rounded.lg}"
    typography: "{typography.label}"
    height: 44px
  button-primary-hover:
    backgroundColor: "{colors.arcane-light}"
    textColor: "{colors.canvas}"
  button-buy:
    backgroundColor: "{colors.gold}"
    textColor: "{colors.canvas}"
    rounded: "{rounded.lg}"
    typography: "{typography.label}"
    height: 44px
  button-neutral:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    height: 44px
  product-tile:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
  chip:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink-secondary}"
    rounded: "{rounded.md}"
    height: 36px
  chip-active:
    backgroundColor: "{colors.arcane}"
    textColor: "{colors.canvas}"
  badge-stock-low:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.gold}"
---

## Overview

Un site de joueurs, sombre, dense en données, qui laisse les illustrations des cartes faire le spectacle. L'interface se tient en retrait : surfaces grises à peine plus claires que le fond, filets fins, un seul bleu pour agir et un or pour acheter. Le goût de référence est celui des sites de statistiques de jeux (dpm.lol, op.gg), pas celui d'une vitrine de marque.

Dans la boutique, l'image de la carte est le héros : elle occupe la plus grande part de chaque tuile, l'interface autour reste discrète.

## Colors

- **Canvas (#1c1c1e)** : le fond de toutes les pages. Jamais de noir pur.
- **Surface (#232328), Surface raised (#2c2c34), Surface overlay (#363640)** : trois marches de gris pour les blocs, les survols et les menus.
- **Ink (#f1f5f9)** : le texte principal. **Ink secondary** et **Ink muted** portent le texte d'appoint ; ink-muted tient 4,5:1 sur surface-raised.
- **Arcane (#0ea5e9)** : la seule couleur d'action (liens, boutons principaux, onglet actif). Le texte posé dessus est sombre (canvas), jamais blanc.
- **Gold (#f59e0b)** : l'achat (« Acheter sur CardNexus ») et la rareté (« Dernier exemplaire », précommande). Texte sombre dessus.

Règle du site : une pastille de couleur unie avec un texte neutre, ou un texte coloré sur fond neutre. Jamais un fond teinté sous un texte de la même couleur, jamais de dégradé décoratif. Seule exception : le reflet holographique des cartes foil au survol, qui imite l'objet.

## Typography

Rubik pour les titres de page et les prix, Plus Jakarta Sans pour tout le reste. Les titres de section font 24 px gras, les sous-titres 18 px demi-gras, tous en ink (règle posée hors couche dans globals.css). Les chiffres (prix, stocks, compteurs) sont en chiffres tabulaires. Pas de capitales pour les libellés.

## Layout

Pages de contenu larges : max-w-5xl au moins, max-w-7xl pour les listes. Marges de 16 px sur mobile, 24 px au-delà. Mobile d'abord : grille de 2 colonnes à 375 px, 4 à 5 sur bureau. Zones tactiles de 44 px au moins.

## Elevation & Depth

Pas d'ombre lourde : la profondeur vient des marches de surface et des filets (hairline). Les ombres restent celles de Tailwind, réglage d'Allan du 23 septembre 2026.

## Shapes

Rayon de 10 px pour les boutons et champs, 12 px pour les tuiles et blocs, 8 px pour les pastilles. Les cartes de jeu gardent leur propre coin (0 px sur le cadre : l'image porte déjà le sien).

## Components

- **Bouton principal** : `src/components/bouton.tsx` (BoutonLien pour aller quelque part, Bouton pour agir). Variante `achat` en or.
- **Tuile produit** : image au ratio de la carte (744 x 1039, soit environ 63:88), nom, extension et numéro, badges de langue et de variante, prix « dès », stock réel.
- **Pastille de filtre** : contour fin au repos, arcane plein une fois choisie, compteur de résultats à droite.
- **Badge de stock** : « Dernier exemplaire » en or, « N en stock » en ink-muted.

## Do's and Don'ts

- Faire : montrer la carte en grand ; afficher langue et état avant le clic ; n'afficher que des compteurs réels.
- Faire : respecter prefers-reduced-motion (le reflet holo et les zooms s'arrêtent).
- Ne pas faire : de dégradé violet ou bleu décoratif, de glassmorphism, d'ombre lourde, d'emoji dans l'interface.
- Ne pas faire : de fausse urgence (compte à rebours, « 3 personnes regardent »).
- Ne pas faire : de tiret cadratin dans le texte affiché.
