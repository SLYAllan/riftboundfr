export const dynamic = "force-dynamic";

import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { verifyAdmin } from "@/lib/auth";
import { CANAUX, NOM_CANAL, STATUTS, TYPES } from "@/lib/boutique";
import { OngletsBoutique } from "./ui";
import { ArticlesAdmin } from "./articles-admin";
import { PrixAValider } from "./prix-a-valider";

const NOM_STATUT = { DRAFT: "Brouillon", AVAILABLE: "En vente", SOLD_OUT: "Épuisé", ARCHIVED: "Archivé" } as const;

export default async function AdminBoutique({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await verifyAdmin();
  const p = await searchParams;
  const where: Prisma.ShopListingWhereInput = {};
  if (p.type && (TYPES as readonly string[]).includes(p.type)) where.type = p.type as never;
  if (p.canal && (CANAUX as readonly string[]).includes(p.canal)) where.channel = p.canal as never;
  if (p.statut && (STATUTS as readonly string[]).includes(p.statut)) where.status = p.statut as never;
  else where.status = { not: "ARCHIVED" };
  if (p.apricer) { where.price = null; where.status = { not: "ARCHIVED" }; }
  if (p.q) where.title = { contains: p.q, mode: "insensitive" };

  const [articles, sansIdCardmarket, geles] = await Promise.all([
    prisma.shopListing.findMany({ where, orderBy: { updatedAt: "desc" }, take: 500 }),
    prisma.shopListing.findMany({
      where: { channel: "CARDNEXUS", cardmarketProductId: null, status: { not: "ARCHIVED" } },
      select: { title: true },
    }),
    prisma.shopListing.findMany({
      where: { pricePending: { not: null }, status: { not: "ARCHIVED" } },
      select: { id: true, title: true, price: true, pricePending: true },
      orderBy: { title: "asc" },
    }),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-ink" style={{ fontFamily: "var(--font-rubik)" }}>Boutique</h1>
      <OngletsBoutique actif="/admin/boutique" />
      <PrixAValider geles={geles.map((g) => ({ ...g, pricePending: g.pricePending! }))} />

      <form className="flex flex-wrap items-end gap-2 text-sm" method="get">
        <label className="flex flex-col gap-1 text-ink-muted">Recherche
          <input name="q" defaultValue={p.q} className="h-9 rounded-lg border border-hairline-field bg-surface px-2 text-ink" />
        </label>
        <label className="flex flex-col gap-1 text-ink-muted">Type
          <select name="type" defaultValue={p.type ?? ""} className="h-9 rounded-lg border border-hairline-field bg-surface px-2 text-ink">
            <option value="">Tous</option><option value="SINGLE">Cartes</option><option value="SEALED">Scellé</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 text-ink-muted">Canal
          <select name="canal" defaultValue={p.canal ?? ""} className="h-9 rounded-lg border border-hairline-field bg-surface px-2 text-ink">
            <option value="">Tous</option>
            {CANAUX.map((c) => <option key={c} value={c}>{NOM_CANAL[c]}</option>)}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-ink-muted">Statut
          <select name="statut" defaultValue={p.statut ?? ""} className="h-9 rounded-lg border border-hairline-field bg-surface px-2 text-ink">
            <option value="">Tous sauf archivés</option>
            {STATUTS.map((s) => <option key={s} value={s}>{NOM_STATUT[s]}</option>)}
          </select>
        </label>
        <label className="flex h-9 items-center gap-2 text-ink">
          <input type="checkbox" name="apricer" value="1" defaultChecked={!!p.apricer} /> À pricer
        </label>
        <button className="h-9 rounded-lg bg-arcane px-3 font-semibold text-canvas">Filtrer</button>
      </form>

      <ArticlesAdmin
        articles={articles.map((a) => ({
          id: a.id, title: a.title, type: a.type, setCode: a.setCode, language: a.language, condition: a.condition,
          variant: a.variant, price: a.price, quantity: a.quantity, reservedQuantity: a.reservedQuantity,
          channel: a.channel, status: a.status, isPreorder: a.isPreorder, image: a.images[0] ?? null,
        }))}
        sansIdCardmarket={sansIdCardmarket.map((a) => a.title)}
      />
    </div>
  );
}
