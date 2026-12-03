import { NOM_COMMERCIAL, type VendeurComplet } from "@/lib/vendeur";

/** L'identité du vendeur, la même dans les CGV et les mentions légales. */
export function IdentiteVendeur({ v }: { v: VendeurComplet }) {
  return (
    <ul className="mt-3 space-y-1 rounded-xl border border-hairline bg-surface p-5 text-ink-secondary">
      <li><span className="font-semibold text-ink">{v.nom}</span>, {v.forme}, nom commercial {NOM_COMMERCIAL}</li>
      <li>Adresse : {v.adresse.join(", ")}</li>
      <li>SIRET : {v.siret}</li>
      <li>Immatriculation : {v.rcs}</li>
      <li>Code APE : {v.ape}</li>
      <li>Numéro de TVA intracommunautaire : {v.tva}. TVA non applicable, art. 293 B du CGI.</li>
      <li>Téléphone : {v.telephone}</li>
      <li>E-mail : <a href={`mailto:${v.email}`} className="text-arcane underline">{v.email}</a></li>
    </ul>
  );
}
