import type { Metadata } from "next";
import Link from "@/components/lien";
import { prisma, safeQuery } from "@/lib/prisma";
import { findCard } from "@/lib/card-printing";
import { decodeDeck } from "@/lib/deck-codec";
import { deckCoverageItems, deckIdentifiers, resolveDeckCards } from "@/lib/deck-cards";
import { lienAchatDeck, lienBoutique } from "@/lib/cardnexus";
import { ETATS, NOM_ETAT, NOM_LANGUE, repartirDeck, type CarteDeck, type Etat, type OffreDeck } from "@/lib/boutique";
import { chargerVitrine } from "@/lib/boutique-vitrine";
import { resized } from "@/lib/utils";
import { EnteteBoutique, MentionAffiliation } from "../vitrine";
import { AjoutDeck } from "./ajout-deck";

export const metadata: Metadata = { title: { absolute: "Acheter un deck - Boutique Riftbound France" }, robots: { index: false } };

type Params = { slug?: string; share?: string; etat?: string };

/** Les cartes d'un deck du site (`slug`) ou d'un deck partagé (`share`), par carte de la base. */
async function cartesDu(p: Params): Promise<{ titre: string; retour: string; cartes: CarteDeck[]; introuvables: number } | null> {
  if (p.slug) {
    const deck = await safeQuery(
      () => prisma.deck.findUnique({ where: { slug: p.slug }, include: { cards: { include: { card: true } } } }),
      null,
      "deck à acheter",
    );
    if (!deck) return null;
    return {
      titre: deck.title,
      retour: `/decks/${deck.slug}`,
      cartes: deck.cards.map((c) => ({ cardId: c.card.id, riftboundId: c.card.riftboundId, name: c.card.name, quantity: c.quantity })),
      introuvables: 0,
    };
  }
  if (p.share) {
    const deck = await safeQuery(() => prisma.communityDeck.findUnique({ where: { shareCode: p.share } }), null, "deck partagé à acheter");
    if (!deck) return null;
    const decode = decodeDeck(deck.deckCode);
    if (!decode) return null;
    const { map } = await resolveDeckCards(deckIdentifiers(decode));
    let introuvables = 0;
    const cartes = deckCoverageItems(decode).flatMap((i) => {
      const c = findCard(map, i.cardId);
      if (!c) { introuvables++; return []; }
      return [{ cardId: c.id, riftboundId: c.riftboundId, name: c.name, quantity: i.quantity }];
    });
    return { titre: deck.title, retour: `/d/${deck.shareCode}`, cartes, introuvables };
  }
  return null;
}

export default async function AcheterDeck({ searchParams }: { searchParams: Promise<Params> }) {
  const p = await searchParams;
  const etatMin: Etat = (ETATS as readonly string[]).includes(p.etat ?? "") ? (p.etat as Etat) : "EX";
  const [deck, vitrine] = await Promise.all([cartesDu(p), chargerVitrine()]);

  if (!deck) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <EnteteBoutique titre="Acheter un deck" fil={[{ name: "Boutique", href: "/boutique" }]} />
        <p className="mt-6 text-ink-secondary">Ce deck est introuvable. Ouvre-le depuis sa page, bouton « Acheter ce deck ».</p>
      </div>
    );
  }

  const offres: (OffreDeck & { image: string | null })[] = (vitrine?.produits ?? []).flatMap((pr) =>
    pr.cardId
      ? pr.exemplaires
          .filter((e) => e.action.genre === "panier" && e.price != null && !e.isPreorder)
          .map((e) => ({
            id: e.id, cardId: pr.cardId!, condition: e.condition, language: e.language, variant: e.variant,
            price: e.price!, dispo: e.dispo, maxPerOrder: e.maxPerOrder, image: pr.image,
          }))
      : [],
  );
  const { enStock, manquantes } = repartirDeck(deck.cartes, offres, etatMin);
  const lienReste = manquantes.length ? lienAchatDeck(manquantes) ?? lienBoutique() : null;
  const base = new URLSearchParams(p.slug ? { slug: p.slug } : { share: p.share! });

  return (
    <div className="mx-auto max-w-5xl px-4 pb-16 pt-10 sm:px-6">
      <EnteteBoutique
        titre={`Acheter ${deck.titre}`}
        intro="Ce qu'on a en stock part de chez nous ; le reste se commande en une fois sur CardNexus."
        fil={[{ name: "Boutique", href: "/boutique" }, { name: "Acheter un deck", href: `/boutique/deck?${base}` }]}
      />
      <p className="mt-2 text-sm"><Link href={deck.retour} className="text-arcane underline">Revenir au deck</Link></p>

      <nav aria-label="État minimum" className="mt-6 flex flex-wrap items-center gap-2 text-sm">
        <span className="text-ink-secondary">État minimum :</span>
        {ETATS.map((e) => (
          <Link
            key={e}
            href={`/boutique/deck?${new URLSearchParams({ ...Object.fromEntries(base), etat: e })}`}
            aria-current={e === etatMin ? "true" : undefined}
            title={NOM_ETAT[e]}
            className={`inline-flex h-11 items-center rounded-lg px-3 md:h-9 ${e === etatMin ? "bg-arcane font-semibold text-canvas" : "bg-surface text-ink-secondary hover:text-ink"}`}
          >
            {e}
          </Link>
        ))}
      </nav>

      <section aria-labelledby="chez-nous" className="mt-8">
        <h2 id="chez-nous" className="text-2xl font-bold text-ink">En stock chez nous</h2>
        {enStock.length === 0 ? (
          <p className="mt-3 text-ink-secondary">Aucune carte de ce deck n&apos;est en stock dans cet état pour le moment.</p>
        ) : (
          <AjoutDeck
            lignes={enStock.map((x) => ({
              listingId: x.offre.id,
              nom: x.carte.name,
              details: [NOM_LANGUE[x.offre.language], x.offre.condition].filter(Boolean).join(", "),
              prix: x.offre.price,
              quantite: x.quantite,
              max: Math.min(x.offre.dispo, x.offre.maxPerOrder ?? Infinity),
              image: offres.find((o) => o.id === x.offre.id)?.image ? resized(offres.find((o) => o.id === x.offre.id)!.image!, 48) : null,
            }))}
          />
        )}
      </section>

      <section aria-labelledby="le-reste" className="mt-12">
        <h2 id="le-reste" className="text-2xl font-bold text-ink">Le reste sur CardNexus</h2>
        {manquantes.length === 0 ? (
          <p className="mt-3 text-ink-secondary">Tout le deck est en stock chez nous.</p>
        ) : (
          <>
            <p className="mt-3 text-ink-secondary">
              {manquantes.reduce((s, c) => s + c.quantity, 0)} carte{manquantes.length > 1 ? "s" : ""} : le lien ouvre le Cart Wizard de CardNexus, qui compose le panier le moins cher chez ses vendeurs.
            </p>
            <ul className="mt-3 columns-1 gap-6 text-sm text-ink-secondary sm:columns-2">
              {manquantes.map((c) => <li key={c.cardId} className="break-inside-avoid py-0.5"><span className="tabular-nums text-ink">{c.quantity}</span> {c.name}</li>)}
            </ul>
            {lienReste && (
              <a href={lienReste} target="_blank" rel="sponsored noopener" className="mt-4 inline-flex h-12 items-center rounded-lg bg-corail px-5 font-semibold text-canvas hover:bg-corail-light">
                Acheter le reste sur CardNexus
              </a>
            )}
          </>
        )}
        <p className="mt-6 text-sm text-ink-secondary">
          Tu préfères le recevoir monté, cartes manquantes comprises ?{" "}
          <Link href={`/service-client?deck=${encodeURIComponent(deck.retour)}`} className="text-arcane underline" data-suivi="deck_monte_sur_mesure">Demande-le</Link> : je te dis le
          prix et le délai.
        </p>
        {deck.introuvables > 0 && (
          <p className="mt-3 text-sm text-warning">{deck.introuvables} carte(s) du deck n&apos;ont pas été reconnues : vérifie la liste avant de commander.</p>
        )}
      </section>

      <div className="mt-12 border-t border-hairline pt-6"><MentionAffiliation /></div>
    </div>
  );
}
