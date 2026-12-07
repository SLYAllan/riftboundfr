import Link from "@/components/lien";
import { ArrowRight } from "lucide-react";
import type { Banniere } from "@/lib/boutique";

// Partagée par la vitrine et l'aperçu des réglages : l'aperçu montre ce que verra le client.
/**
 * La bannière réglée dans l'admin. Bureau : le texte à gauche, sur le voile. Mobile : le
 * texte sous l'image, recadrée sur sa droite où sont les cartes, pour ne pas les couvrir.
 */
export function BanniereVitrine({ b }: { b: Banniere }) {
  return (
    <Link href={b.lien} className="group relative block overflow-hidden bg-surface">
      <div className="relative aspect-[16/9] sm:aspect-[16/5]">
        {/* Image de la base ou de /public : next/image demanderait de déclarer l'hôte de chacune. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={b.image} alt="" className="absolute inset-0 h-full w-full object-cover object-right transition-[filter] duration-200 group-hover:brightness-110" />
        <div className="absolute inset-0 hidden bg-gradient-to-r from-canvas via-canvas/70 to-transparent transition-opacity duration-150 group-hover:opacity-55 sm:block" />
      </div>
      <div className="p-4 transition-transform duration-150 motion-safe:group-hover:-translate-y-1 sm:absolute sm:inset-y-0 sm:left-0 sm:flex sm:max-w-[52%] sm:flex-col sm:justify-center sm:p-10">
        <p className="texte-sur-art text-2xl font-black text-ink sm:text-4xl">{b.titre}</p>
        {b.texte && <p className="texte-sur-art mt-2 text-sm text-ink-secondary sm:text-base">{b.texte}</p>}
        <p className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-arcane">
          Voir <ArrowRight className="size-4" aria-hidden="true" />
        </p>
      </div>
    </Link>
  );
}
