/**
 * L'identité du vendeur de la boutique, lue dans l'environnement (Coolify) : le dépôt
 * est public, et ces informations n'ont rien à y faire. La facture, les CGV, la page
 * livraison et les mentions légales la lisent ici, pour ne jamais dire deux choses
 * différentes.
 *
 * BOUTIQUE_VENDEUR (prénom et nom, suivis de « EI »), BOUTIQUE_FORME (forme juridique),
 * BOUTIQUE_SIRET, BOUTIQUE_RCS, BOUTIQUE_APE, BOUTIQUE_TVA (numéro intracommunautaire),
 * BOUTIQUE_ADRESSE (lignes séparées par « | »), BOUTIQUE_TELEPHONE, BOUTIQUE_EMAIL,
 * BOUTIQUE_MEDIATEUR (nom, site et adresse, lignes séparées par « | »).
 */
export const NOM_COMMERCIAL = "UwUTCG";

export interface Vendeur {
  nom: string | null;
  forme: string | null;
  siret: string | null;
  rcs: string | null;
  ape: string | null;
  tva: string | null;
  adresse: string[];
  telephone: string | null;
  email: string | null;
  mediateur: string[];
}

/** Le vendeur tel que la loi demande de l'afficher : seul le médiateur peut encore manquer. */
export type VendeurComplet = { [C in keyof Vendeur]: NonNullable<Vendeur[C]> };

const lignes = (v: string | undefined) => (v ?? "").split("|").map((l) => l.trim()).filter(Boolean);

export function vendeur(env: Record<string, string | undefined> = process.env): Vendeur {
  const texte = (cle: string) => env[cle]?.trim() || null;
  return {
    nom: texte("BOUTIQUE_VENDEUR"),
    forme: texte("BOUTIQUE_FORME"),
    siret: texte("BOUTIQUE_SIRET"),
    rcs: texte("BOUTIQUE_RCS"),
    ape: texte("BOUTIQUE_APE"),
    tva: texte("BOUTIQUE_TVA"),
    adresse: lignes(env.BOUTIQUE_ADRESSE),
    telephone: texte("BOUTIQUE_TELEPHONE"),
    email: texte("BOUTIQUE_EMAIL"),
    mediateur: lignes(env.BOUTIQUE_MEDIATEUR),
  };
}

/** Lève en nommant toutes les variables absentes : une page légale à trous ne vaut rien. */
export function vendeurObligatoire(env: Record<string, string | undefined> = process.env): VendeurComplet {
  const v = vendeur(env);
  const manquantes = (Object.keys(v) as (keyof Vendeur)[])
    .filter((c) => c !== "mediateur" && !v[c]?.length)
    .map((c) => `BOUTIQUE_${c === "nom" ? "VENDEUR" : c.toUpperCase()}`);
  if (manquantes.length) throw new Error(`Variables manquantes : ${manquantes.join(", ")}`);
  return v as VendeurComplet;
}

/** Ce qui manque encore, en clair : la page l'affiche à la place de l'information. */
export function aCompleter(quoi: string): string {
  return `[À COMPLÉTER : ${quoi}]`;
}
