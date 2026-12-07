import Link from "@/components/lien";
import { morceaux } from "@/lib/texte-balise";

/** Rend `**gras**` et `[mots](adresse)` (voir `texte-balise.ts`) dans une page. */
export function TexteBalise({ s }: { s: string }) {
  return (
    <>
      {morceaux(s).map((m, i) =>
        "texte" in m ? (
          m.texte
        ) : "gras" in m ? (
          <span key={i} className="font-semibold text-ink">{m.gras}</span>
        ) : m.href.startsWith("/") ? (
          <Link key={i} href={m.href} className="text-arcane underline">{m.lien}</Link>
        ) : (
          <a key={i} href={m.href} className="text-arcane underline">{m.lien}</a>
        ),
      )}
    </>
  );
}
