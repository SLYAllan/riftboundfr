import { headers } from "next/headers";
import { rateLimit } from "@/lib/rate-limit";
import { retrouverCommande } from "@/lib/boutique-serveur";
import { Bouton } from "@/components/bouton";

const champ = "mt-1 h-11 w-full rounded-lg border border-hairline-field bg-surface px-3 text-ink placeholder:text-ink-muted";

/**
 * Retrouver une commande sans compte, pour le suivi comme pour la rétractation : une
 * seule limite d'essais pour les deux. Le numéro de facture se devine (F000001,
 * F000002…) : sans elle, il suffirait d'essayer des mails à la chaîne.
 */
export async function chercherCommande(numero: string, email: string): Promise<{ id: string } | { refus: string }> {
  const req = new Request("http://local", { headers: await headers() });
  if (!rateLimit(req, { bucket: "suivi-commande", limit: 10, windowMs: 10 * 60_000 })) {
    return { refus: "Trop d'essais. Réessaie dans quelques minutes." };
  }
  const id = await retrouverCommande(numero, email);
  return id ? { id } : { refus: "Aucune commande ne correspond à ce numéro et à ce mail." };
}

export function FormulaireRetrouver({ numero, email, refus }: { numero?: string; email?: string; refus: string | null }) {
  return (
    <form method="get" className="mt-6 grid max-w-xl gap-4 sm:grid-cols-2">
      <label className="text-sm font-medium text-ink">
        Numéro de commande
        <input name="numero" required defaultValue={numero} placeholder="F000123" autoComplete="off" className={champ} />
      </label>
      <label className="text-sm font-medium text-ink">
        Mail utilisé pour la commande
        <input name="email" type="email" required defaultValue={email} autoComplete="email" className={champ} />
      </label>
      {refus && <p role="alert" className="text-sm text-corail sm:col-span-2">{refus}</p>}
      <div className="sm:col-span-2">
        <Bouton type="submit">Retrouver ma commande</Bouton>
      </div>
    </form>
  );
}
