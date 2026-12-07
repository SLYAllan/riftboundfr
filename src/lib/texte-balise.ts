/**
 * Un texte légal écrit une fois, rendu deux fois : en page (liens, gras) et en PDF joint au
 * mail de confirmation (texte brut). Deux balises seulement : `**gras**` et `[mots](adresse)`.
 */
export type Morceau = { texte: string } | { gras: string } | { lien: string; href: string };

const BALISE = /\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;

export function morceaux(s: string): Morceau[] {
  const out: Morceau[] = [];
  let i = 0;
  for (const m of s.matchAll(BALISE)) {
    if (m.index > i) out.push({ texte: s.slice(i, m.index) });
    out.push(m[1] != null ? { gras: m[1] } : { lien: m[2], href: m[3] });
    i = m.index + m[0].length;
  }
  if (i < s.length) out.push({ texte: s.slice(i) });
  return out;
}

/**
 * Le même texte sans balise, pour le PDF : un lien vers une page du site garde son adresse
 * complète (le PDF se lit hors du site), une adresse mail n'est écrite qu'une fois.
 */
export function texteBrut(s: string, origine: string): string {
  return morceaux(s)
    .map((m) => ("texte" in m ? m.texte : "gras" in m ? m.gras : m.href.startsWith("/") ? `${m.lien} (${origine}${m.href})` : m.lien))
    .join("");
}
