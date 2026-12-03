import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "@/components/lien";
import { prisma } from "@/lib/prisma";
import { retractationPossible } from "@/lib/boutique";
import { cheminRetractation, cleCommandeValide } from "@/lib/boutique-serveur";
import { vendeur } from "@/lib/vendeur";
import { chercherCommande, FormulaireRetrouver } from "../retrouver-commande";
import { FormulaireRetractation } from "./formulaire";

export const metadata: Metadata = { title: { absolute: "Renoncer au contrat - Boutique Riftbound France" }, robots: { index: false } };

type Params = { commande?: string; cle?: string; numero?: string; email?: string };

const p = "mt-3 max-w-2xl leading-relaxed text-ink-secondary";

export default async function Retractation({ searchParams }: { searchParams: Promise<Params> }) {
  const { commande: id, cle, numero, email } = await searchParams;

  let refus: string | null = null;
  if (numero && email) {
    const trouve = await chercherCommande(numero, email);
    if ("id" in trouve) redirect(cheminRetractation(trouve.id));
    refus = trouve.refus;
  }

  const c =
    id && cle && cleCommandeValide(id, cle)
      ? await prisma.order.findUnique({ where: { id }, include: { items: true, withdrawals: { orderBy: { createdAt: "asc" } } } })
      : null;
  const contact = vendeur().email;

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold text-ink" style={{ fontFamily: "var(--font-rubik)" }}>Renoncer au contrat</h1>
      <p className={p}>
        Tu as 14 jours à compter de la réception du colis pour te rétracter, sans avoir à te justifier. Les frais de retour
        sont à ta charge, et un produit scellé ouvert ne se reprend pas au prix payé :{" "}
        <Link href="/cgv" className="text-arcane underline">conditions de vente</Link>, section 9.
      </p>

      {!c ? (
        <>
          <p className={p}>
            {id ? "Ce lien n'est pas valable. " : ""}Retrouve ta commande avec le numéro écrit dans le mail de confirmation
            {contact ? (
              <>
                . Tu peux aussi écrire à <a href={`mailto:${contact}`} className="text-arcane underline">{contact}</a>
              </>
            ) : null}
            .
          </p>
          <FormulaireRetrouver numero={numero} email={email} refus={refus} />
        </>
      ) : (
        <>
          {c.withdrawals.length > 0 && (
            <p className={p}>
              Déclaration déjà reçue le{" "}
              {c.withdrawals.map((w) => w.createdAt.toLocaleDateString("fr-FR", { timeZone: "Europe/Paris" })).join(", ")}.
            </p>
          )}
          {c.invoiceNumber && retractationPossible(c) ? (
            <FormulaireRetractation
              commande={c.id}
              cle={cle!}
              numero={c.invoiceNumber}
              nom={c.name}
              email={c.email}
              articles={c.items.map((i) => ({ id: i.id, libelle: `${i.quantity} × ${i.titleSnapshot}` }))}
            />
          ) : (
            <p className={p}>Cette commande n&apos;a rien à rétracter : elle n&apos;est pas payée, ou elle est déjà remboursée.</p>
          )}
        </>
      )}
    </div>
  );
}
