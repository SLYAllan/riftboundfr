import Link from "@/components/lien";
import Image from "next/image";
import { tr } from "@/lib/i18n-server";
import { NOM_COMMERCIAL, vendeur } from "@/lib/vendeur";

type LienPied = { href: string; label: string; boutique?: true };

const liensSite: LienPied[] = [
  { href: "/cartes", label: "Cartes" },
  { href: "/decks", label: "Decks" },
  { href: "/tier-list", label: "Tier List" },
  { href: "/guides", label: "Guides" },
  { href: "/tournois", label: "Tournois" },
  { href: "/articles", label: "Articles" },
  { href: "/deckbuilder", label: "Deckbuilder" },
  { href: "/boutique", label: "Boutique", boutique: true },
  { href: "/a-propos", label: "À propos" },
];

// L'aide et le légal, sur leur propre ligne : un acheteur les cherche là, en bas de page.
const liensAide: LienPied[] = [
  { href: "/service-client", label: "Service client", boutique: true },
  { href: "/boutique/commande", label: "Suivre une commande", boutique: true },
  { href: "/livraison", label: "Livraison", boutique: true },
  { href: "/cgv", label: "CGV", boutique: true },
  // Mots imposés par l'art. D. 221-5 : la rétractation en ligne reste visible partout.
  { href: "/boutique/retractation", label: "Renoncer au contrat ici", boutique: true },
  { href: "/mentions-legales", label: "Mentions légales", boutique: true },
  { href: "/confidentialite", label: "Confidentialité" },
];

function LigneLiens({ liens, t, fin }: { liens: LienPied[]; t: (s: string) => string; fin?: React.ReactNode }) {
  return (
    // py-1 sur chaque lien : sans lui la cible fait 16px de haut et les cercles de
    // 24px de deux liens voisins se chevauchent (WCAG 2.5.8).
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 py-1.5 text-xs text-ink-muted [&_a]:py-1">
      {liens.map((lien, i) => (
        <span key={lien.href} className="flex items-center gap-x-4">
          <Link href={lien.href} className="hover:text-ink transition-colors">{t(lien.label)}</Link>
          {/* Pas de couleur propre : text-hairline est une couleur de BORDURE (10 %
              d'opacité), le point tombait à 1,19:1. Il hérite du text-ink-muted. */}
          {(i < liens.length - 1 || fin) && <span aria-hidden="true">·</span>}
        </span>
      ))}
      {fin}
    </div>
  );
}

export async function Footer({ boutique = false }: { boutique?: boolean }) {
  const t = await tr();
  const garder = (l: LienPied) => boutique || !l.boutique;
  const v = boutique ? vendeur() : null;

  return (
    <footer data-chrome="site" className="border-t border-hairline bg-surface">
      <div className="mx-auto max-w-7xl px-6 sm:px-8 lg:px-12">
        <LigneLiens liens={liensSite.filter(garder)} t={t} />
        <LigneLiens
          liens={liensAide.filter(garder)}
          t={t}
          // Boutique ouverte, le contact passe par le service client ; fermée, il reste le mail du site.
          fin={boutique ? undefined : <a href="mailto:contact@riftboundfrance.fr" className="hover:text-ink transition-colors">Contact</a>}
        />
        {v?.nom && v.siret && (
          <p className="pb-1.5 text-[11px] text-ink-muted">
            {t("Boutique")} {NOM_COMMERCIAL} · {v.nom}{v.forme ? `, ${v.forme}` : ""} · SIRET {v.siret}
          </p>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center gap-3 border-t border-hairline py-3">
          <div className="flex items-center gap-3">
            <Image src="/logorbfr.png" alt="Riftbound France" width={224} height={112} className="h-7 w-auto" />
          </div>
          <p className="text-[11px] leading-snug text-ink-muted sm:ml-auto sm:max-w-3xl sm:text-right">
            &copy; {new Date().getFullYear()} Riftbound France &middot; riftboundfrance.fr.{" "}
            {t("Site non approuvé par Riot Games. Riot Games et toutes les propriétés associées sont des marques de Riot Games, Inc.")}
          </p>
        </div>
      </div>
    </footer>
  );
}
