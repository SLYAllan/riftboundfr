import { TexteBalise } from "@/components/texte-balise";
import { lignesIdentite } from "@/lib/cgv";
import type { VendeurComplet } from "@/lib/vendeur";

/** L'identité du vendeur, la même dans les CGV, leur PDF et les mentions légales. */
export function IdentiteVendeur({ v }: { v: VendeurComplet }) {
  return (
    <ul className="mt-3 space-y-1 rounded-xl border border-hairline bg-surface p-5 text-ink-secondary">
      {lignesIdentite(v).map((l) => <li key={l}><TexteBalise s={l} /></li>)}
    </ul>
  );
}
