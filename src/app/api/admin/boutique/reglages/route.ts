import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/auth";
import { LIMITES_BANNIERE, lireBanniere, paysLivrable, lireOffrePrecommande, lirePaliers, lireTarifs } from "@/lib/boutique";
import { Prisma } from "@prisma/client";

export async function PATCH(req: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  const d = await req.json().catch(() => null);
  if (!d || typeof d !== "object") return NextResponse.json({ error: "JSON invalide" }, { status: 400 });
  const data: Record<string, unknown> = {};
  for (const cle of ["shopOpen", "directSalesEnabled", "preordersEnabled", "showCardmarketItems"] as const) {
    if (cle in d) {
      if (typeof d[cle] !== "boolean") return NextResponse.json({ error: `${cle} invalide` }, { status: 400 });
      data[cle] = d[cle];
    }
  }
  if ("shippingRates" in d) {
    const { tarifs, rejets } = lireTarifs(d.shippingRates);
    if (rejets) return NextResponse.json({ error: `${rejets} tarif(s) mal rempli(s) : nom, identifiant, montants en centimes, tranches de poids croissantes et distinctes.` }, { status: 400 });
    if (new Set(tarifs.map((t) => t.id)).size !== tarifs.length) return NextResponse.json({ error: "Deux tarifs ont le même identifiant." }, { status: 400 });
    data.shippingRates = tarifs;
  }
  for (const cle of ["freeShippingThreshold", "realPhotosThreshold", "singleWeightGrams"] as const) {
    if (cle in d) {
      const v = d[cle] == null || d[cle] === "" ? null : Number(d[cle]);
      if (v != null && (!Number.isInteger(v) || v < 0 || (cle === "singleWeightGrams" && v === 0))) return NextResponse.json({ error: `${cle} invalide` }, { status: 400 });
      if (cle === "realPhotosThreshold" && v == null) return NextResponse.json({ error: "Le seuil des photos réelles est obligatoire." }, { status: 400 });
      data[cle] = v;
    }
  }
  // Fidélité : paliers { seuil, offert } en centimes (vide = coupé), durée de 1 à 365 jours, minimum ou vide.
  if ("loyaltyTiers" in d) {
    const paliers = lirePaliers(d.loyaltyTiers);
    if (!paliers) return NextResponse.json({ error: "Paliers de fidélité : des seuils différents, et un montant offert plus petit que son seuil." }, { status: 400 });
    data.loyaltyTiers = paliers;
  }
  if ("preorderOffer" in d) {
    const offre = d.preorderOffer == null ? null : lireOffrePrecommande(d.preorderOffer);
    if (d.preorderOffer != null && !offre) return NextResponse.json({ error: "Offre de précommande : un seuil, et une réduction plus petite que lui (ou un pourcentage de 1 à 50, ou le texte du cadeau)." }, { status: 400 });
    data.preorderOffer = offre ?? Prisma.DbNull;
  }
  if ("banner" in d) {
    const banniere = d.banner == null ? null : lireBanniere(d.banner);
    if (d.banner != null && !banniere) {
      return NextResponse.json({ error: `Bannière : une image choisie ou envoyée ici, un titre de ${LIMITES_BANNIERE.titre} caractères au plus, un texte de ${LIMITES_BANNIERE.texte}, et un lien du site qui commence par « / ».` }, { status: 400 });
    }
    data.banner = banniere ?? Prisma.DbNull;
  }
  if ("loyaltyDays" in d) {
    if (!Number.isInteger(d.loyaltyDays) || d.loyaltyDays < 1 || d.loyaltyDays > 365) return NextResponse.json({ error: "Durée du code de fidélité : de 1 à 365 jours." }, { status: 400 });
    data.loyaltyDays = d.loyaltyDays;
  }
  if ("loyaltyMinOrder" in d) {
    if (d.loyaltyMinOrder != null && (!Number.isInteger(d.loyaltyMinOrder) || d.loyaltyMinOrder < 1)) return NextResponse.json({ error: "Minimum de fidélité invalide." }, { status: 400 });
    data.loyaltyMinOrder = d.loyaltyMinOrder ?? null;
  }
  if ("shippingDelay" in d) {
    data.shippingDelay = typeof d.shippingDelay === "string" && d.shippingDelay.trim() ? d.shippingDelay.trim().slice(0, 80) : null;
  }
  if ("allowedCountries" in d) {
    const pays = Array.isArray(d.allowedCountries) ? d.allowedCountries : [];
    const faux = pays.filter((p: unknown) => typeof p !== "string" || !paysLivrable(p));
    if (pays.length === 0 || faux.length) {
      return NextResponse.json({ error: `Pays : codes à deux lettres que Stripe connaît (FR, BE, GB…), au moins un.${faux.length ? ` Refusé : ${faux.join(", ")}.` : ""}` }, { status: 400 });
    }
    data.allowedCountries = pays;
  }
  const r = await prisma.shopSettings.upsert({ where: { id: "boutique" }, create: { id: "boutique", ...data }, update: data });
  return NextResponse.json(r);
}
