import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/auth";
import { lireTarifs } from "@/lib/boutique";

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
  // Fidélité : pourcentage de 0 (coupé) à 50, durée de 1 à 365 jours, minimum en centimes ou vide.
  if ("loyaltyPercent" in d) {
    if (!Number.isInteger(d.loyaltyPercent) || d.loyaltyPercent < 0 || d.loyaltyPercent > 50) return NextResponse.json({ error: "Pourcentage de fidélité : de 0 à 50." }, { status: 400 });
    data.loyaltyPercent = d.loyaltyPercent;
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
    if (pays.length === 0 || !pays.every((p: unknown) => typeof p === "string" && /^[A-Z]{2}$/.test(p))) {
      return NextResponse.json({ error: "Pays : codes à deux lettres (FR, BE…), au moins un." }, { status: 400 });
    }
    data.allowedCountries = pays;
  }
  const r = await prisma.shopSettings.upsert({ where: { id: "boutique" }, create: { id: "boutique", ...data }, update: data });
  return NextResponse.json(r);
}
