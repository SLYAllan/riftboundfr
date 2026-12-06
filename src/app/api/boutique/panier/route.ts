import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  NOM_ETAT, NOM_LANGUE, NOM_VARIANTE, actionArticle, etatOffrePrecommande, libelleOffre, lireCodePromo, lireLignes, lireOffrePrecommande,
  lirePaliers, recompenseFidelite, reductionCode, reductionRetenue, lireTarifs, poidsPanier, stockDisponible, tarifsPourPanier, verifierPanier,
} from "@/lib/boutique";
import { reglages, versArticle } from "@/lib/boutique-serveur";
import { boutiqueVisiblePourMoi } from "@/lib/boutique-acces";
import { boxtalActif } from "@/lib/boxtal";
import { chercherCode } from "@/lib/boutique-codes";
import { rateLimit, tooMany } from "@/lib/rate-limit";

/** Le panier relu en base : ce que le navigateur affiche vient d'ici, pas du localStorage. */
export async function POST(req: NextRequest) {
  // Relu à chaque changement de quantité, et chaque code y est vérifié chez Stripe : la
  // limite est large pour un acheteur et coupe une boucle.
  if (!rateLimit(req, { bucket: "boutique-panier", limit: 60 })) return tooMany("Trop de requêtes. Réessaie dans une minute.");
  if (!(await boutiqueVisiblePourMoi())) return NextResponse.json({ error: "La boutique n'est pas encore ouverte." }, { status: 404 });
  const d = await req.json().catch(() => null);
  const lignes = lireLignes(d);
  if (!lignes) return NextResponse.json({ error: "Panier illisible" }, { status: 400 });
  const r = await reglages();
  const articles = await prisma.shopListing.findMany({ where: { id: { in: lignes.map((l) => l.listingId) } } });
  const verdict = lignes.length ? verifierPanier(lignes, articles.map(versArticle), r) : null;
  const sousTotal = verdict?.ok ? verdict.sousTotal : null;
  // Le code se relit chez Stripe à chaque passage : coupé ou épuisé entre-temps, il tombe.
  let code: { code: string; reduction: number } | null = null;
  let codeErreur: string | null = null;
  if (d?.code && sousTotal != null) {
    const saisi = lireCodePromo(d.code);
    const trouve = saisi ? await chercherCode(saisi).catch((cause) => {
      console.error("[boutique] lecture d'un code chez Stripe :", cause instanceof Error ? cause.message : cause);
      return null;
    }) : null;
    const r = trouve ? reductionCode(trouve, sousTotal) : null;
    if (!trouve || !r) codeErreur = "Ce code n'existe pas ou n'est plus valable.";
    else if ("erreur" in r) codeErreur = r.erreur;
    else code = { code: trouve.code, reduction: r.reduction };
  }
  const offre = lireOffrePrecommande(r.preorderOffer);
  const etat = offre?.actif && verdict?.ok && verdict.type === "PREORDER" ? etatOffrePrecommande(offre, verdict.sousTotal) : null;
  const retenue = reductionRetenue(code?.reduction ?? 0, etat?.reduction ?? 0);
  const reduction = retenue === "code" ? code!.reduction : retenue === "offre" ? etat!.reduction : 0;
  const paliers = lirePaliers(r.loyaltyTiers) ?? [];
  // Les mêmes tarifs que ceux que Stripe proposera : le moins cher sert d'estimation.
  const tarifs = verdict?.ok
    ? tarifsPourPanier(
        lireTarifs(r.shippingRates).tarifs, verdict.lignes.map((l) => l.article.type), verdict.sousTotal - reduction, r.freeShippingThreshold,
        poidsPanier(verdict.lignes, r.singleWeightGrams).grammes,
        // Avant le choix du point, les modes relais comptent dans l'estimation, si Boxtal est branché.
        boxtalActif() ? "tous" : null,
      )
    : [];
  return NextResponse.json({
    articles: articles.map((a) => {
      const dispo = stockDisponible(a);
      return {
        id: a.id,
        title: a.title,
        details: [a.setCode, NOM_LANGUE[a.language], a.condition ? NOM_ETAT[a.condition] : null, a.variant !== "NORMAL" ? NOM_VARIANTE[a.variant] : null]
          .filter(Boolean).join(", "),
        price: a.price,
        image: a.images[0] ?? null,
        isPreorder: a.isPreorder,
        releaseDate: a.releaseDate,
        disponible: Number.isFinite(dispo) ? dispo : null,
        maxPerOrder: a.maxPerOrder,
        enVente: actionArticle(versArticle(a), r)?.genre === "panier",
      };
    }),
    erreur: verdict && !verdict.ok ? verdict.erreur : null,
    mixte: verdict && !verdict.ok && articles.some((a) => a.isPreorder) && articles.some((a) => !a.isPreorder),
    sousTotal,
    code,
    codeErreur,
    // La réduction appliquée au paiement : le code, ou l'offre de précommande si elle est plus forte.
    reduction: retenue ? { source: retenue, montant: reduction } : null,
    offrePrecommande: offre && etat ? { seuil: offre.seuil, libelle: libelleOffre(offre), ...etat } : null,
    fidelite: paliers.length && sousTotal != null ? recompenseFidelite(sousTotal - reduction, paliers) : null,
    livraisonDes: tarifs.length ? Math.min(...tarifs.map((t) => t.amount)) : null,
    // Les réseaux où choisir un point pour ce panier : la carte du panier n'affiche qu'eux.
    reseauxRelais: [...new Set(tarifs.flatMap((t) => (t.reseauRelais ? [t.reseauRelais] : [])))],
    seuilLivraisonOfferte: r.freeShippingThreshold,
  });
}
