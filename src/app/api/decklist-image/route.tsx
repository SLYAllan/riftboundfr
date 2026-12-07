import { ImageResponse } from "next/og";
import { type NextRequest } from "next/server";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { prisma } from "@/lib/prisma";
import { decodeDeck } from "@/lib/deck-codec";
import { displayLegendName } from "@/lib/utils";
import { allowSvgInSharp } from "@/lib/og-sharp";
import { findCard } from "@/lib/card-printing";
import { resolveDeckCards, deckIdentifiers } from "@/lib/deck-cards";
import { rateLimit, tooMany } from "@/lib/rate-limit";
import { getTournamentInfo } from "@/lib/tournament-flags";
import { afficherPlacement } from "@/lib/deck-listing-params";
import { getBannerUrl } from "@/lib/banners";
import { cartesCles, couperAuMot, datesEnFrancais } from "@/lib/apercu";
import { apercuDeck } from "@/lib/apercu-image";

export const runtime = "nodejs";

const DOMAIN_COLORS: Record<string, string> = {
  Fury: "#ef4444",
  Calm: "#22c55e",
  Mind: "#3b82f6",
  Body: "#f97316",
  Chaos: "#8b5cf6",
  Order: "#eab308",
  Sorcery: "#ec4899",
};

const DOMAIN_LABELS_FR: Record<string, string> = {
  Fury: "Furie",
  Calm: "Calme",
  Mind: "Esprit",
  Body: "Corps",
  Chaos: "Chaos",
  Order: "Ordre",
  Sorcery: "Sorcellerie",
};

interface CardInfo {
  name: string;
  imageUrl: string | null;
  quantity: number;
  energy: number | null;
  type: string;
  domains: string[];
  section: string;
}

// 1:1 square - the safest format for Twitter/X (no cropping in the timeline)
// Rendu en 2000 px : à 1000 le texte des cartes devenait illisible une fois
// l'image recompressée par X. Toutes les dimensions ci-dessous suivent.
//
// `story` est le 9:16 des formats verticaux (story, reel, short). Même densité
// de pixels que le carré à largeur égale, donc même lisibilité après
// recompression. La mise en page est identique : seul le cadre change, et
// `pickSizes` retrouve tout seul la taille de carte qui rentre.
const FORMATS = {
  square: { w: 2000, h: 2000 },
  // 1620 et pas 1350 : le cadre vertical est étroit, donc le nombre de colonnes est
  // dicté par la largeur. À 1350 le solveur tombait à 132 px de large par carte sur un
  // gros deck, illisible. À 1620 il tient 184 px pour le même deck, soit 39 % de plus,
  // sans changer le rapport 9:16.
  story: { w: 1620, h: 2880 },
} as const;
type FormatKey = keyof typeof FORMATS;

// Gouttière entre cartes et marge latérale, serrées au maximum : à dix colonnes,
// chaque pixel repris ici passe dans la largeur des cartes.
const CARD_GAP = 8;
const SIDE_PAD = 40;
// Écart entre les deux groupes quand Runes et Champs de bataille partagent une bande.
const BAND_SPACING = 56;

// Choisit la PLUS GRANDE taille de carte qui laisse tout le deck (deck principal +
// runes + champs de bataille + réserve) tenir dans le cadre.
//
// Deux ou trois runes et trois champs de bataille occupaient chacun une bande pleine
// largeur : sur onze colonnes, huit restaient vides et la moitié de la hauteur partait
// en fond perdu, ce qui rabaissait toutes les cartes. Quand les deux groupes tiennent
// côte à côte, ils partagent une bande, et la place récupérée revient aux cartes.
function pickSizes(mainN: number, runeN: number, bfN: number, sideN: number, width: number, height: number) {
  const BODY_W = width - SIDE_PAD * 2;
  const HEADER = 356; // bloc Légende du haut, carte de Légende à sa taille de base
  const FOOTER = 128;
  const SECT = 68; // titre de section + espacement
  const BAND_GAP = 24; // marginTop entre deux sections
  // Pas de 4 px : le palier grossier laissait jusqu'à 200 px inutilisés en bas.
  for (let pw = 320; pw >= 104; pw -= 4) {
    const ph = Math.round(pw * 1.4);
    const lw = Math.round(pw * 1.7);
    const lh = Math.round(pw * 1.2);
    const cols = Math.floor((BODY_W + CARD_GAP) / (pw + CARD_GAP));
    if (cols < 1) continue;
    const bfCols = Math.max(1, Math.floor((BODY_W + CARD_GAP) / (lw + CARD_GAP)));
    const rowH = ph + CARD_GAP;
    const runeW = runeN ? runeN * (pw + CARD_GAP) - CARD_GAP : 0;
    const bfW = bfN ? bfN * (lw + CARD_GAP) - CARD_GAP : 0;
    const paired = runeN > 0 && bfN > 0 && runeW + BAND_SPACING + bfW <= BODY_W;

    let h = HEADER + FOOTER;
    h += SECT + Math.ceil(mainN / cols) * rowH;
    if (paired) {
      h += BAND_GAP + SECT + Math.max(rowH, lh + CARD_GAP);
    } else {
      if (runeN) h += BAND_GAP + SECT + Math.ceil(runeN / cols) * rowH;
      if (bfN) h += BAND_GAP + SECT + Math.ceil(bfN / bfCols) * (lh + CARD_GAP);
    }
    if (sideN) h += BAND_GAP + SECT + Math.ceil(sideN / cols) * rowH;
    if (h <= height) return { pw, ph, lw, lh, paired, slack: height - h };
  }
  return { pw: 104, ph: 146, lw: 177, lh: 125, paired: false, slack: 0 };
}

// Logos de domaine. Les fichiers sont en WebP et satori ne les lit pas : on les
// convertit en PNG une fois, puis on garde le résultat en mémoire du processus.
const domainIconCache = new Map<string, string | null>();
async function domainIconDataUri(domain: string): Promise<string | null> {
  const cached = domainIconCache.get(domain);
  if (cached !== undefined) return cached;
  let uri: string | null = null;
  try {
    const sharp = (await import("sharp")).default;
    const buf = await readFile(join(process.cwd(), "public", "icons", `${domain}.webp`));
    const png = await sharp(buf).resize(96, 96, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
    uri = `data:image/png;base64,${png.toString("base64")}`;
  } catch {
    uri = null; // domaine sans logo (Sorcellerie) → on retombe sur la pastille
  }
  domainIconCache.set(domain, uri);
  return uri;
}

// La taille des cartes est bornée par le nombre de colonnes, donc par la largeur : la
// hauteur qui reste après le meilleur découpage ne peut pas leur profiter. Elle part
// dans la carte de Légende, qui était minuscule pour un bloc qui prend tout le haut.
const LEGEND_BASE_H = 252;
function legendSize(slack: number, frameH: number) {
  // Plafond proportionnel au cadre : le 9:16 a bien plus de rab que le carré, et
  // sans ça il se retrouvait avec trois gros blancs entre les sections.
  const max = Math.round(frameH * 0.235);
  const h = Math.min(LEGEND_BASE_H + Math.max(0, slack), max);
  return { w: Math.round(h / 1.4), h };
}

// Le CDN de Riot redimensionne à la demande. Sans `w`, chaque image tirait 45 cartes
// en 744 px (700 Ko pièce) pour les dessiner à 200 px : 11 s et 75 Mo par image, et
// une rafale de robots sur les pages de deck mettait le site à terre (coupures du
// 17 octobre). Le PNG reste : les coins des cartes sont transparents.
//
// Pas d'`overflow: hidden` dans cette image : satori le traduit en masque SVG, et
// sharp calcule chaque masque sur toute la surface. Les cadres racine, corps et carte
// s'emboîtaient en 141 masques, 8,8 s de conversion par image. L'arrondi d'une carte
// passe par le `borderRadius` de son <img>, qui reste une simple découpe.
function imageALaTaille(url: string, largeur: number): string {
  if (!url.includes("cmsassets.rgpub.io")) return url;
  // Arrondie à 50 px : chaque nouvelle largeur est fabriquée par le CDN au premier
  // appel (10 s pour une story), et la taille des cartes varie de 4 px en 4 px.
  return `${url}${url.includes("?") ? "&" : "?"}w=${Math.ceil(largeur / 50) * 50}`;
}

function CardSlot({ card, w, h }: { card: CardInfo; w: number; h: number }) {
  const imgSrc = card.imageUrl ? imageALaTaille(card.imageUrl, w) : null;

  return (
    <div
      style={{
        display: "flex",
        position: "relative",
        width: w,
        height: h,
        borderRadius: 12,
        flexShrink: 0,
      }}
    >
      {imgSrc ? (
        <img
          src={imgSrc}
          width={w}
          height={h}
          style={{
            objectFit: "cover",
            borderRadius: 12,
          }}
        />
      ) : (
        <div
          style={{
            display: "flex",
            width: w,
            height: h,
            backgroundColor: "#0f2d34",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 12,
            border: "2px solid #153b43",
          }}
        >
          <span
            style={{
              color: "#89a4ab",
              fontSize: 20,
              textAlign: "center",
              padding: 8,
            }}
          >
            {card.name}
          </span>
        </div>
      )}
      {card.quantity > 1 && (
        <div
          style={{
            display: "flex",
            position: "absolute",
            top: 8,
            right: 8,
            backgroundColor: "rgba(11, 34, 39, 0.85)",
            borderRadius: 8,
            padding: "2px 12px",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <span
            style={{
              color: "#fff",
              fontSize: 24,
              fontWeight: 700,
            }}
          >
            x{card.quantity}
          </span>
        </div>
      )}
    </div>
  );
}

function SectionHeader({ label, count }: { label: string; count: number }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 16,
        marginBottom: 16,
        marginTop: 8,
      }}
    >
      <span
        style={{
          color: "#85ced1",
          fontSize: 28,
          fontWeight: 700,
          textTransform: "uppercase",
          letterSpacing: 2,
        }}
      >
        {label}
      </span>
      <span style={{ color: "#89a4ab", fontSize: 26 }}>({count})</span>
      <div
        style={{
          display: "flex",
          flex: 1,
          height: 2,
          backgroundColor: "#153b43",
        }}
      />
    </div>
  );
}

function CardRow({ cards, w, h }: { cards: CardInfo[]; w: number; h: number }) {
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        gap: CARD_GAP,
      }}
    >
      {cards.map((card, i) => (
        <CardSlot key={`${card.name}-${i}`} card={card} w={w} h={h} />
      ))}
    </div>
  );
}

async function fetchDeckFromSlug(slug: string) {
  const deck = await prisma.deck.findUnique({
    where: { slug },
    include: {
      cards: {
        include: { card: true },
        orderBy: [{ section: "asc" }, { card: { energy: "asc" } }, { card: { name: "asc" } }],
      },
    },
  });

  if (!deck || !deck.published) return null;

  // Resolve legend card if not in deck cards
  const hasLegendSection = deck.cards.some(
    (dc) => dc.section === "legend" && dc.card.type === "Legend",
  );

  let legendCard: typeof deck.cards[0]["card"] | null = null;
  if (!hasLegendSection) {
    const dashName = deck.legendName.replace(", ", " - ");
    const prefix = deck.legendName.split(",")[0].split(" - ")[0].trim();
    legendCard = await prisma.card.findFirst({
      where: {
        OR: [
          { riftboundId: deck.legendId },
          { type: "Legend", name: { equals: deck.legendName, mode: "insensitive" } },
          { type: "Legend", name: { equals: dashName, mode: "insensitive" } },
        ],
      },
    });
    if (!legendCard) {
      legendCard = await prisma.card.findFirst({
        where: {
          type: "Legend",
          name: { startsWith: prefix, mode: "insensitive" },
          NOT: { name: { contains: "Overnumbered" } },
        },
      });
    }
  }

  const cards: CardInfo[] = [];

  // Add resolved legend if needed
  if (legendCard && !deck.cards.some((dc) => dc.card.id === legendCard!.id)) {
    cards.push({
      name: legendCard.name,
      imageUrl: legendCard.imageUrl,
      quantity: 1,
      energy: legendCard.energy,
      type: legendCard.type,
      domains: legendCard.domains,
      section: "legend",
    });
  }

  for (const dc of deck.cards) {
    cards.push({
      name: dc.card.name,
      imageUrl: dc.card.imageUrl,
      quantity: dc.quantity,
      energy: dc.card.energy,
      type: dc.card.type,
      domains: dc.card.domains,
      section: dc.section,
    });
  }

  return {
    title: deck.title,
    legendName: deck.legendName,
    playerName: deck.playerName ?? deck.authorName ?? null,
    tournamentContext: deck.tournamentContext ?? null,
    placement: deck.placement ?? null,
    record: deck.record ?? null,
    cards,
    domains: getLegendDomains(cards),
  };
}

async function fetchDeckFromCode(deckCode: string) {
  const decoded = decodeDeck(deckCode);
  if (!decoded) return null;

  const { map: cardMap } = await resolveDeckCards(deckIdentifiers(decoded));

  function resolve(
    entries: { cardId: string; quantity: number }[],
    section: string,
  ): CardInfo[] {
    return entries
      .map((e) => {
        const card =
          findCard(cardMap, e.cardId);
        if (!card) return null;
        return {
          name: card.name,
          imageUrl: card.imageUrl,
          quantity: e.quantity,
          energy: card.energy,
          type: card.type,
          domains: card.domains,
          section,
        };
      })
      .filter(Boolean) as CardInfo[];
  }

  const cards: CardInfo[] = [
    ...resolve(decoded.legend ? [decoded.legend] : [], "legend"),
    ...resolve(decoded.champion ? [decoded.champion] : [], "legend"),
    ...resolve(decoded.main, "main"),
    ...resolve(decoded.rune, "rune"),
    ...resolve(decoded.battlefield, "battlefield"),
    ...resolve(decoded.side, "side"),
  ];

  const legendCard = cards.find(
    (c) => c.section === "legend" && c.type === "Legend",
  );

  return {
    title: legendCard
      ? displayLegendName(legendCard.name)
      : "Deck Riftbound",
    legendName: legendCard?.name ?? "Deck",
    playerName: null,
    tournamentContext: null,
    placement: null,
    record: null,
    cards,
    domains: getLegendDomains(cards),
  };
}

async function fetchDeckFromShareCode(shareCode: string) {
  const deck = await prisma.communityDeck.findUnique({
    where: { shareCode },
    select: {
      title: true,
      legendName: true,
      authorName: true,
      domains: true,
      deckCode: true,
    },
  });

  if (!deck) return null;

  const decoded = decodeDeck(deck.deckCode);
  if (!decoded) return null;

  const { map: cardMap } = await resolveDeckCards(deckIdentifiers(decoded));

  function resolve(
    entries: { cardId: string; quantity: number }[],
    section: string,
  ): CardInfo[] {
    return entries
      .map((e) => {
        const card =
          findCard(cardMap, e.cardId);
        if (!card) return null;
        return {
          name: card.name,
          imageUrl: card.imageUrl,
          quantity: e.quantity,
          energy: card.energy,
          type: card.type,
          domains: card.domains,
          section,
        };
      })
      .filter(Boolean) as CardInfo[];
  }

  const cards: CardInfo[] = [
    ...resolve(decoded.legend ? [decoded.legend] : [], "legend"),
    ...resolve(decoded.champion ? [decoded.champion] : [], "legend"),
    ...resolve(decoded.main, "main"),
    ...resolve(decoded.rune, "rune"),
    ...resolve(decoded.battlefield, "battlefield"),
    ...resolve(decoded.side, "side"),
  ];

  return {
    title: deck.title,
    legendName: deck.legendName,
    playerName: deck.authorName,
    tournamentContext: null,
    placement: null,
    record: null,
    cards,
    domains: deck.domains.length > 0 ? deck.domains : getLegendDomains(cards),
  };
}

function getLegendDomains(cards: CardInfo[]): string[] {
  const legend = cards.find(
    (c) => c.section === "legend" && c.type === "Legend",
  );
  return legend?.domains ?? [];
}

// Fond Nuit de l'export : la bannière de la Légende en bichromie aqua, comme les
// ouvertures des pages, fondue dans le bleu nuit. Elle remplace l'ancien tourbillon
// gris-violet (fond-export.png), d'avant la charte du 6 décembre 2026. Lue sur le
// disque et posée en data URI : par l'origine de la requête, satori ne joint pas
// l'hôte interne du conteneur en prod (« Can't load image »). Une fois par bannière.
const bannieresNuit = new Map<string, Promise<string | null>>();
function banniereNuit(chemin: string | null): Promise<string | null> {
  if (!chemin) return Promise.resolve(null);
  let promesse = bannieresNuit.get(chemin);
  if (!promesse) {
    promesse = (async () => {
      try {
        const sharp = (await import("sharp")).default;
        const brut = await readFile(join(process.cwd(), "public", chemin));
        const jpeg = await sharp(brut)
          .resize({ width: 1400 })
          .grayscale()
          .linear(1.25, -20)
          .tint({ r: 133, g: 206, b: 209 })
          .jpeg({ quality: 82 })
          .toBuffer();
        return `data:image/jpeg;base64,${jpeg.toString("base64")}`;
      } catch (cause) {
        console.error("[decklist-image] bannière illisible :", cause instanceof Error ? cause.message : cause);
        return null;
      }
    })();
    bannieresNuit.set(chemin, promesse);
  }
  return promesse;
}

export async function GET(req: NextRequest) {
  // Chaque rendu coûte plusieurs secondes de processeur, et n'importe qui peut en
  // demander un pour n'importe quel code : les coupures 503 du 17 octobre venaient
  // de rafales sur cette route. Dix par minute couvrent un visiteur (export carré
  // et 9:16) et l'aperçu d'un lien collé dans Discord. Le serveur de dev n'est pas
  // limité : on y génère les visuels des best-of à la suite, sous une seule adresse.
  if (process.env.NODE_ENV === "production" && !rateLimit(req, { bucket: "decklist-image", limit: 10 })) {
    return tooMany();
  }
  await allowSvgInSharp();
  const { searchParams } = req.nextUrl;
  const slug = searchParams.get("slug");
  const code = searchParams.get("code");
  const shareCode = searchParams.get("share");
  // ?format=story pour le 9:16, carré par défaut : tout ce qui existait continue
  // de rendre exactement la même image.
  const formatKey: FormatKey = searchParams.get("format") === "story" ? "story" : "square";
  const WIDTH = FORMATS[formatKey].w;
  const HEIGHT = FORMATS[formatKey].h;

  if (!slug && !code && !shareCode) {
    return new Response(
      JSON.stringify({ error: "Provide ?slug=, ?code=, or ?share= parameter" }),
      { status: 400, headers: { "Content-Type": "application/json" } },
    );
  }

  let deckData;
  try {
    if (slug) {
      deckData = await fetchDeckFromSlug(slug);
    } else if (shareCode) {
      deckData = await fetchDeckFromShareCode(shareCode);
    } else {
      deckData = await fetchDeckFromCode(code!);
    }
  } catch {
    return new Response(
      JSON.stringify({ error: "Failed to fetch deck data" }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }

  if (!deckData) {
    return new Response(JSON.stringify({ error: "Deck not found" }), {
      status: 404,
      headers: { "Content-Type": "application/json" },
    });
  }

  const { legendName, cards, domains } = deckData;
  const bgUrl = await banniereNuit(getBannerUrl(legendName));
  // Le code de deck ne transporte que des cartes : le titre saisi dans le deckbuilder
  // s'y perdait et l'image retombait sur le nom de la Légende. On l'accepte en
  // paramètre plutôt que de changer le format du code, qui sert aussi aux liens de
  // partage. Borné à 80 caractères, la mise en page en tronque déjà l'affichage.
  const titleParam = searchParams.get("title")?.trim().slice(0, 80);
  const title = titleParam || deckData.title;
  // Même raison pour le joueur et le tournoi : un deck rendu depuis un code n'a ni
  // l'un ni l'autre, et un visuel de deck de tournoi doit créditer son joueur. Les
  // decks de la base gardent leurs valeurs si le paramètre n'est pas fourni.
  const param = (k: string, max: number) => searchParams.get(k)?.trim().slice(0, max) || null;
  const playerName = param("player", 60) ?? deckData.playerName;
  const tournamentContext = param("tournament", 80) ?? deckData.tournamentContext;
  const placement = param("place", 20) ?? deckData.placement;
  const record = param("record", 20) ?? deckData.record;

  // Organize cards by section
  const legendCards = cards.filter(
    (c) => c.section === "legend" && c.type === "Legend",
  );
  // Le champion peut arriver en section "champion" (code deck d'article) ou
  // "legend" non-Légende (deck en base) → on reconnaît les deux, comme partout.
  const championCards = cards.filter(
    (c) => (c.section as string) === "champion" || (c.section === "legend" && c.type !== "Legend"),
  );
  const mainCards = cards
    .filter((c) => c.section === "main")
    .sort(
      (a, b) => (a.energy ?? 99) - (b.energy ?? 99) || a.name.localeCompare(b.name),
    );
  const runeCards = cards.filter((c) => c.section === "rune");
  const battlefieldCards = cards.filter((c) => c.section === "battlefield");
  const sideCards = cards
    .filter((c) => c.section === "side")
    .sort(
      (a, b) => (a.energy ?? 99) - (b.energy ?? 99) || a.name.localeCompare(b.name),
    );

  // Combine champion into main for display
  const mainDisplayCards = [...championCards, ...mainCards];
  const mainCount = mainDisplayCards.reduce((s, c) => s + c.quantity, 0);
  const sideCount = sideCards.reduce((s, c) => s + c.quantity, 0);

  const domainColor1 = DOMAIN_COLORS[domains[0]] ?? "#8b5cf6";
  const domainColor2 = DOMAIN_COLORS[domains[1]] ?? domainColor1;

  const legendImgUrl = legendCards[0]?.imageUrl || null;

  // ?format=apercu : l'image large des aperçus de lien (Discord, X), en 1200 × 630.
  // Même route, parce que c'est LE visuel de deck ; autre gabarit, parce que le carré
  // complet se lit mal en petit, pèse 4,4 Mo et coûte 5 à 7 secondes. Ici l'illustration
  // de la Légende, la place, et quatre cartes clés.
  if (searchParams.get("format") === "apercu") {
    const raretes = new Map(
      (
        await prisma.card.findMany({
          where: { name: { in: mainDisplayCards.map((c) => c.name) } },
          select: { name: true, rarity: true },
        })
      ).map((c) => [c.name, c.rarity] as const),
    );
    const info = tournamentContext ? getTournamentInfo(tournamentContext) : null;
    const place = placement ? afficherPlacement(placement, "fr") : null;
    const sous = place ? `${place}${info?.playerCount ? ` sur ${info.playerCount} joueurs` : ""}` : couperAuMot(title, 34);
    const pied = tournamentContext
      ? [info?.name ?? datesEnFrancais(tournamentContext), info?.date ? datesEnFrancais(info.date) : null].filter((l): l is string => Boolean(l))
      : ["Deck partagé sur Riftbound France"];
    return apercuDeck({
      legende: displayLegendName(legendName),
      sous,
      pied,
      banniere: getBannerUrl(legendName),
      cartes: cartesCles(mainDisplayCards, raretes).map((c) => c.imageUrl!),
    });
  }

  // Largest card sizes that still fit the whole deck in the square.
  const { pw, ph, lw, lh, paired, slack } = pickSizes(
    mainDisplayCards.length,
    runeCards.length,
    battlefieldCards.length,
    sideCards.length,
    WIDTH,
    HEIGHT,
  );
  const legend = legendSize(slack, HEIGHT);
  const domainIcons = Object.fromEntries(
    await Promise.all(domains.map(async (d) => [d, await domainIconDataUri(d)] as const)),
  ) as Record<string, string | null>;

  return new ImageResponse(
    (
      <div
        style={{
          width: WIDTH,
          height: HEIGHT,
          display: "flex",
          flexDirection: "column",
          backgroundColor: "#0b2227",
          position: "relative",
        }}
      >
        {/* La Légende en bichromie aqua, en haut à droite, fondue dans le bleu nuit :
            vers la gauche pour le texte de l'en-tête, vers le bas pour les cartes. */}
        {bgUrl && (
          <img
            src={bgUrl}
            width={Math.round(WIDTH * 0.72)}
            height={Math.round(HEIGHT * (formatKey === "story" ? 0.24 : 0.3))}
            style={{ position: "absolute", top: 0, right: 0, width: Math.round(WIDTH * 0.72), height: Math.round(HEIGHT * (formatKey === "story" ? 0.24 : 0.3)), objectFit: "cover", objectPosition: "50% 25%", opacity: 0.55 }}
          />
        )}
        {bgUrl && (
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: WIDTH,
              height: Math.round(HEIGHT * (formatKey === "story" ? 0.24 : 0.3)),
              display: "flex",
              backgroundImage: "linear-gradient(90deg, #0b2227 28%, rgba(11, 34, 39, 0.55) 62%, rgba(11, 34, 39, 0.1) 100%)",
            }}
          />
        )}
        {bgUrl && (
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: WIDTH,
              height: Math.round(HEIGHT * (formatKey === "story" ? 0.24 : 0.3)),
              display: "flex",
              backgroundImage: "linear-gradient(180deg, rgba(11, 34, 39, 0) 45%, #0b2227 100%)",
            }}
          />
        )}

        {/* Filet du haut : une couleur pleine par domaine, pas de dégradé */}
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 6, display: "flex" }}>
          <div style={{ display: "flex", flex: 1, backgroundColor: domainColor1 }} />
          <div style={{ display: "flex", flex: 1, backgroundColor: domainColor2 }} />
        </div>

        {/* ===== HEADER ===== */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            padding: `48px ${SIDE_PAD}px 28px`,
            position: "relative",
          }}
        >
          {/* Legend image + info row */}
          <div
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: 40,
            }}
          >
            {/* Legend card image */}
            {legendImgUrl && (
              <div
                style={{
                  display: "flex",
                  width: legend.w,
                  height: legend.h,
                  flexShrink: 0,
                }}
              >
                <img
                  src={imageALaTaille(legendImgUrl, legend.w)}
                  width={legend.w}
                  height={legend.h}
                  style={{ objectFit: "cover", borderRadius: 16 }}
                />
              </div>
            )}

            {/* Info column */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                flex: 1,
                gap: 12,
              }}
            >
              {/* Legend name */}
              <div
                style={{
                  display: "flex",
                  fontSize: 56,
                  fontWeight: 800,
                  color: "#e3f4f4",
                  lineHeight: 1.2,
                }}
              >
                {displayLegendName(legendName)}
              </div>

              {/* Domains */}
              {domains.length > 0 && (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 16,
                    marginTop: 4,
                  }}
                >
                  {/* Logo du domaine + texte neutre : pas de fond teinté sous du texte teinté */}
                  {domains.map((d) => (
                    <div
                      key={d}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 12,
                        marginRight: 12,
                        color: "#93b9bd",
                        fontSize: 30,
                        fontWeight: 700,
                      }}
                    >
                      {domainIcons[d] ? (
                        <img src={domainIcons[d]!} width={38} height={38} />
                      ) : (
                        <div
                          style={{
                            display: "flex",
                            width: 24,
                            height: 24,
                            borderRadius: 12,
                            backgroundColor: DOMAIN_COLORS[d] ?? "#8b5cf6",
                          }}
                        />
                      )}
                      {DOMAIN_LABELS_FR[d] ?? d}
                    </div>
                  ))}
                </div>
              )}

              {/* Tournament + player info */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 4,
                  marginTop: 8,
                }}
              >
                {tournamentContext && (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                      fontSize: 28,
                      color: "#93b9bd",
                    }}
                  >
                    <span style={{ display: "flex" }}>{tournamentContext}</span>
                    {placement && (
                      <span
                        style={{
                          display: "flex",
                          color: "#f59e0b",
                          fontWeight: 700,
                        }}
                      >
                        {placement}
                      </span>
                    )}
                    {record && (
                      <span style={{ display: "flex", color: "#89a4ab", fontWeight: 600 }}>
                        ({record})
                      </span>
                    )}
                  </div>
                )}
                {playerName && (
                  <div
                    style={{
                      display: "flex",
                      fontSize: 28,
                      color: "#89a4ab",
                    }}
                  >
                    par {playerName}
                  </div>
                )}
              </div>

              {/* Deck title if different from legend name */}
              {title !== displayLegendName(legendName) && (
                <div
                  style={{
                    display: "flex",
                    fontSize: 32,
                    fontWeight: 600,
                    color: "#93b9bd",
                    marginTop: 4,
                  }}
                >
                  {title.length > 50 ? title.slice(0, 50) + "..." : title}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Separator */}
        <div
          style={{
            display: "flex",
            height: 2,
            margin: `0 ${SIDE_PAD}px`,
            backgroundColor: "#153b43",
          }}
        />

        {/* ===== CARD GRID BODY ===== */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            flex: 1,
            // Le gros de la hauteur restante part dans la carte de Légende ; le
            // reliquat est réparti entre les sections plutôt que laissé en bas.
            justifyContent: "space-between",
            padding: `32px ${SIDE_PAD}px`,
            gap: 8,
          }}
        >
          {/* Main deck section */}
          <SectionHeader label="Deck Principal" count={mainCount} />
          <CardRow cards={mainDisplayCards} w={pw} h={ph} />

          {/* Runes et champs de bataille : côte à côte quand ils tiennent sur une bande */}
          {paired ? (
            <div style={{ display: "flex", marginTop: 24, gap: BAND_SPACING }}>
              <div style={{ display: "flex", flexDirection: "column", width: runeCards.length * (pw + CARD_GAP) - CARD_GAP }}>
                <SectionHeader label="Runes" count={runeCards.reduce((s, r) => s + r.quantity, 0)} />
                <CardRow cards={runeCards} w={pw} h={ph} />
              </div>
              <div style={{ display: "flex", flexDirection: "column", width: battlefieldCards.length * (lw + CARD_GAP) - CARD_GAP }}>
                <SectionHeader label="Champs de bataille" count={battlefieldCards.reduce((s, b) => s + b.quantity, 0)} />
                <CardRow cards={battlefieldCards} w={lw} h={lh} />
              </div>
            </div>
          ) : (
            // Une vraie colonne et pas un fragment : satori posait les deux blocs du
            // fragment sur une même ligne, et en 9:16 le troisième champ de bataille
            // sortait du cadre (mesuré le 7 décembre 2026).
            <div style={{ display: "flex", flexDirection: "column" }}>
              {runeCards.length > 0 && (
                <div style={{ display: "flex", flexDirection: "column", marginTop: 24 }}>
                  <SectionHeader label="Runes" count={runeCards.reduce((s, r) => s + r.quantity, 0)} />
                  <CardRow cards={runeCards} w={pw} h={ph} />
                </div>
              )}
              {battlefieldCards.length > 0 && (
                <div style={{ display: "flex", flexDirection: "column", marginTop: 24 }}>
                  <SectionHeader
                    label="Champs de bataille"
                    count={battlefieldCards.reduce((s, b) => s + b.quantity, 0)}
                  />
                  <CardRow cards={battlefieldCards} w={lw} h={lh} />
                </div>
              )}
            </div>
          )}

          {/* Side deck section */}
          {sideCards.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", marginTop: 24 }}>
              <SectionHeader label="Réserve" count={sideCount} />
              <CardRow cards={sideCards} w={pw} h={ph} />
            </div>
          )}
        </div>

        {/* ===== FOOTER ===== */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: `32px ${SIDE_PAD}px 48px`,
            borderTop: "2px solid #0f2d34",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 32,
              color: "#89a4ab",
              fontSize: 26,
            }}
          >
            <span style={{ display: "flex" }}>
              {mainCount} cartes
            </span>
            {sideCount > 0 && (
              <span style={{ display: "flex" }}>
                {sideCount} en réserve
              </span>
            )}
            <span style={{ display: "flex" }}>
              {runeCards.reduce((s, r) => s + r.quantity, 0)} runes
            </span>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 16,
              color: "#93b9bd",
              fontSize: 32,
              fontWeight: 700,
            }}
          >
            riftboundfrance.fr
          </div>
        </div>
      </div>
    ),
    {
      width: WIDTH,
      height: HEIGHT,
      headers: {
        "Cache-Control": "public, max-age=3600, s-maxage=3600",
        // Avec ?download=1 le navigateur enregistre un vrai .png au lieu de
        // deviner le nom depuis l'URL (Chrome sortait un fichier sans extension).
        ...(searchParams.get("download")
          ? { "Content-Disposition": `attachment; filename="${fileSlug(slug ?? shareCode ?? "decklist")}.png"` }
          : {}),
      },
    },
  );
}

function fileSlug(s: string): string {
  return s.replace(/[^a-zA-Z0-9_-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "decklist";
}
