export const dynamic = "force-dynamic";

import { verifyAdmin } from "@/lib/auth";
import { listerCodes, type CodeAdmin } from "@/lib/boutique-codes";
import { reglages } from "@/lib/boutique-serveur";
import { lirePaliers } from "@/lib/boutique";
import { OngletsBoutique } from "../ui";
import { FormulaireCodes, FormulaireFidelite } from "./codes";

export default async function Codes() {
  await verifyAdmin();
  const r = await reglages();
  let codes: CodeAdmin[] = [];
  let erreur: string | null = null;
  try {
    codes = await listerCodes();
  } catch (cause) {
    erreur = `Stripe ne répond pas : ${cause instanceof Error ? cause.message : "erreur inconnue"}`;
  }
  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-ink" style={{ fontFamily: "var(--font-rubik)" }}>Codes et fidélité</h1>
      <OngletsBoutique actif="/admin/boutique/codes" />
      <FormulaireFidelite initial={{ paliers: lirePaliers(r.loyaltyTiers) ?? [], minimum: r.loyaltyMinOrder, jours: r.loyaltyDays }} />
      <FormulaireCodes codes={codes.filter((c) => !c.code.startsWith("MERCI-"))} fidelite={codes.filter((c) => c.code.startsWith("MERCI-"))} erreur={erreur} />
    </div>
  );
}
