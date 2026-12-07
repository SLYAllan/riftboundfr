import { TiroirPanier } from "./boutons";
import { boutiqueOuverte, exigerBoutique } from "@/lib/boutique-acces";
import { isAdmin } from "@/lib/auth";
import { reglages } from "@/lib/boutique-serveur";
import { formatEuros } from "@/lib/boutique";

// Le tiroir vit ici : chaque ajout, sur n'importe quelle page de la boutique, l'ouvre.
export default async function LayoutBoutique({ children }: { children: React.ReactNode }) {
  await exigerBoutique();
  // Boutique fermée, les pages de suivi de commande restent ouvertes à l'acheteur :
  // le bandeau, qui l'envoie aux réglages, ne s'adresse qu'à l'admin.
  const admin = await isAdmin();
  const fermee = admin && !(await boutiqueOuverte());
  // Le seuil de livraison offerte en tête de chaque page, comme play-in (veille du
  // 6 décembre 2026) : c'est la première question d'un acheteur. Sans réglage lisible,
  // la ligne se tait plutôt que d'afficher un chiffre faux.
  const r = await reglages().catch(() => null);
  const seuil = r?.freeShippingThreshold ?? null;
  // L'interrupteur des Réglages passe devant le canal de chaque article : sans ce rappel,
  // un article « vente directe » en stock affichait « Bientôt de retour » sans dire pourquoi.
  const venteCoupee = admin && r != null && !r.directSalesEnabled;
  return (
    <>
      <div className="border-b border-hairline bg-surface px-4 py-2">
        <ul className="mx-auto flex max-w-7xl flex-wrap justify-center gap-x-6 gap-y-1 text-[13px] text-ink-secondary">
          {[seuil ? `Livraison offerte dès ${formatEuros(seuil)}` : null, "Expédié depuis la France", "État vérifié à la main", "Paiement sécurisé par Stripe"]
            .filter(Boolean)
            .map((t) => (
              <li key={t} className="flex items-center gap-2"><span className="size-1.5 bg-arcane" aria-hidden="true" />{t}</li>
            ))}
        </ul>
      </div>
      {fermee && (
        <p role="status" className="border-b border-hairline bg-surface px-4 py-2 text-center text-sm text-ink-secondary">
          <span className="mr-2 inline-block size-2 rounded-full bg-corail align-middle" aria-hidden="true" />
          Boutique fermée : le public ne la voit pas. Ouvre-la dans{" "}
          <a href="/admin/boutique/reglages" className="font-semibold text-ink underline underline-offset-2">Réglages</a>.
        </p>
      )}
      {venteCoupee && (
        <p role="status" className="border-b border-hairline bg-surface px-4 py-2 text-center text-sm text-ink-secondary">
          <span className="mr-2 inline-block size-2 rounded-full bg-warning align-middle" aria-hidden="true" />
          Vente directe coupée : les articles en vente directe affichent « Bientôt de retour » ou renvoient vers CardNexus. Allume-la dans{" "}
          <a href="/admin/boutique/reglages" className="font-semibold text-ink underline underline-offset-2">Réglages</a>.
        </p>
      )}
      {children}
      <TiroirPanier />
    </>
  );
}
