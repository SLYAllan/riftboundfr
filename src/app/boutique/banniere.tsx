import Link from "@/components/lien";
import { ArrowRight } from "lucide-react";
import type { Banniere } from "@/lib/boutique";

// Partagée par la vitrine et l'aperçu des réglages : l'aperçu montre ce que verra le client.
/**
 * La bannière réglée dans l'admin. Large : le texte à gauche, sur le voile. Étroite : le
 * texte sous l'image, recadrée sur sa droite où sont les cartes, pour ne pas les couvrir.
 * Le seuil porte sur la largeur de la bannière, pas de la fenêtre : à 640 px de fenêtre, le
 * texte posé sur une image de 180 px de haut perdait 53 px en haut et en bas, et l'aperçu
 * de l'admin, plus étroit que la fenêtre, tombait dans le même cas.
 */
export function BanniereVitrine({ b }: { b: Banniere }) {
  return (
    <Link href={b.lien} className="group @container relative block overflow-hidden bg-surface">
      <div className="relative aspect-[16/9] @xl:aspect-[16/6] @4xl:aspect-[16/5]">
        {/* Image de la base ou de /public : next/image demanderait de déclarer l'hôte de chacune. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={b.image} alt="" className="absolute inset-0 h-full w-full object-cover object-right transition-[filter] duration-200 group-hover:brightness-110" />
        <div className="absolute inset-0 hidden bg-gradient-to-r from-canvas via-canvas/70 to-transparent transition-opacity duration-150 group-hover:opacity-55 @4xl:block" />
      </div>
      {/* Deux lignes au plus pour le titre et le texte : ce qui tient dans 16:5 dès 896 px. */}
      <div className="p-4 transition-transform duration-150 motion-safe:group-hover:-translate-y-1 @4xl:absolute @4xl:inset-y-0 @4xl:left-0 @4xl:flex @4xl:max-w-[52%] @4xl:flex-col @4xl:justify-center @4xl:p-10">
        <p className="texte-sur-art line-clamp-2 text-2xl font-black text-ink @4xl:text-4xl">{b.titre}</p>
        {b.texte && <p className="texte-sur-art mt-2 line-clamp-2 text-sm text-ink-secondary @4xl:text-base">{b.texte}</p>}
        <p className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-arcane">
          Voir <ArrowRight className="size-4" aria-hidden="true" />
        </p>
      </div>
    </Link>
  );
}
