import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { formatEuros } from "@/lib/boutique";
import { cleCommandeValide } from "@/lib/boutique-serveur";
import { BoutonAnnuler } from "./bouton-annuler";

export const metadata: Metadata = { title: { absolute: "Annuler une précommande - Riftbound France" }, robots: { index: false } };

export default async function Annuler({ searchParams }: { searchParams: Promise<{ commande?: string; cle?: string }> }) {
  const { commande: id, cle } = await searchParams;
  const valide = !!id && !!cle && cleCommandeValide(id, cle);
  const commande = valide ? await prisma.order.findUnique({ where: { id }, include: { items: true } }) : null;

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold text-ink" style={{ fontFamily: "var(--font-rubik)" }}>Annuler ma précommande</h1>
      {!commande && <p className="mt-4 text-ink-secondary">Ce lien n&apos;est pas valable. Réponds au mail reçu, je m&apos;en occupe.</p>}
      {commande && commande.status !== "PREORDER_PAID" && (
        <p className="mt-4 text-ink-secondary">Cette précommande ne peut plus être annulée en ligne (elle est déjà {commande.status === "REFUNDED" ? "remboursée" : "en préparation"}).</p>
      )}
      {commande?.status === "PREORDER_PAID" && id && cle && (
        <>
          <p className="mt-4 text-ink-secondary">
            Tu seras remboursé de {formatEuros(commande.total - commande.refundedAmount)} sur ton moyen de paiement.
          </p>
          <ul className="mt-4 list-disc pl-5 text-sm text-ink">
            {commande.items.map((i) => <li key={i.id}>{i.quantity} × {i.titleSnapshot}</li>)}
          </ul>
          <BoutonAnnuler commande={id} cle={cle} />
        </>
      )}
    </div>
  );
}
