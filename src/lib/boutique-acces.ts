import { cache } from "react";
import { notFound } from "next/navigation";
import { prisma, safeQuery } from "@/lib/prisma";
import { isAdmin } from "@/lib/auth";
import { cheminCourant } from "@/lib/i18n-server";
import { boutiqueVisible } from "@/lib/boutique";

// Hors de boutique-serveur.ts : le layout racine lit ceci sur chaque page du site, et
// n'a pas à charger Stripe, les mails et les factures pour autant.

/** En panne de base, ou avant que la colonne existe en production, la boutique reste fermée. */
export const boutiqueOuverte = cache(() =>
  safeQuery(
    async () => (await prisma.shopSettings.findUnique({ where: { id: "boutique" }, select: { shopOpen: true } }))?.shopOpen ?? false,
    false,
    "boutique ouverte",
  ),
);

/** Ouverte, ou fermée mais vue par l'admin. L'admin n'est cherché que boutique fermée. */
export const boutiqueVisiblePourMoi = cache(async (chemin?: string) => {
  const ouverte = await boutiqueOuverte();
  return boutiqueVisible(ouverte, !ouverte && (await isAdmin()), chemin);
});

/** 404 pour le public tant que la boutique est fermée. */
export async function exigerBoutique(chemin?: string) {
  if (!(await boutiqueVisiblePourMoi(chemin ?? (await cheminCourant())))) notFound();
}
