import { TiroirPanier } from "./boutons";
import { boutiqueOuverte, exigerBoutique } from "@/lib/boutique-acces";
import { isAdmin } from "@/lib/auth";

// Le tiroir vit ici : chaque ajout, sur n'importe quelle page de la boutique, l'ouvre.
export default async function LayoutBoutique({ children }: { children: React.ReactNode }) {
  await exigerBoutique();
  // Boutique fermée, les pages de suivi de commande restent ouvertes à l'acheteur :
  // le bandeau, qui l'envoie aux réglages, ne s'adresse qu'à l'admin.
  const fermee = !(await boutiqueOuverte()) && (await isAdmin());
  return (
    <>
      {fermee && (
        <p role="status" className="border-b border-hairline bg-surface px-4 py-2 text-center text-sm text-ink-secondary">
          <span className="mr-2 inline-block size-2 rounded-full bg-corail align-middle" aria-hidden="true" />
          Boutique fermée : le public ne la voit pas. Ouvre-la dans{" "}
          <a href="/admin/boutique/reglages" className="font-semibold text-ink underline underline-offset-2">Réglages</a>.
        </p>
      )}
      {children}
      <TiroirPanier />
    </>
  );
}
