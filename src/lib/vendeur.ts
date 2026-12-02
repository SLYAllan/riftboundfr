/**
 * L'identité du vendeur de la boutique, lue dans l'environnement (Coolify) : le dépôt
 * est public, et ces informations n'ont rien à y faire. La facture, les CGV et les
 * mentions légales la lisent ici, pour ne jamais dire deux choses différentes.
 *
 * BOUTIQUE_VENDEUR, BOUTIQUE_SIRET, BOUTIQUE_ADRESSE (lignes séparées par « | »),
 * BOUTIQUE_EMAIL, BOUTIQUE_MEDIATEUR (nom, site et adresse, lignes séparées par « | »).
 */
export interface Vendeur {
  nom: string | null;
  siret: string | null;
  adresse: string[];
  email: string | null;
  mediateur: string[];
}

const lignes = (v: string | undefined) => (v ?? "").split("|").map((l) => l.trim()).filter(Boolean);

export function vendeur(env: Record<string, string | undefined> = process.env): Vendeur {
  return {
    nom: env.BOUTIQUE_VENDEUR?.trim() || null,
    siret: env.BOUTIQUE_SIRET?.trim() || null,
    adresse: lignes(env.BOUTIQUE_ADRESSE),
    email: env.BOUTIQUE_EMAIL?.trim() || null,
    mediateur: lignes(env.BOUTIQUE_MEDIATEUR),
  };
}

/** Ce qui manque encore, en clair : la page l'affiche à la place de l'information. */
export function aCompleter(quoi: string): string {
  return `[À COMPLÉTER : ${quoi}]`;
}
