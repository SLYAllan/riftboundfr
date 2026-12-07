import type { ReactNode } from "react";
import Link from "@/components/lien";
import { Breadcrumbs, type Crumb } from "@/components/breadcrumbs";

/**
 * En-tête commun des pages de contenu en Nuit : fil d'Ariane, très grand titre en
 * Grift 900, chapô, date de mise à jour. Un seul endroit, pour que les guides, les
 * tournois, les cartes et les articles ne divergent pas.
 */
export function EntetePage({
  fil,
  titre,
  chapo,
  maj,
  className = "",
}: {
  fil: Crumb[];
  titre: ReactNode;
  chapo?: ReactNode;
  maj?: ReactNode;
  className?: string;
}) {
  return (
    <header className={`pt-8 ${className}`}>
      <Breadcrumbs items={fil} />
      <h1 className="mt-3 text-[clamp(38px,5vw,62px)] font-black leading-[1.02] tracking-[-0.02em]">{titre}</h1>
      {chapo && <p className="mt-3 max-w-[68ch] text-lg text-ink-secondary">{chapo}</p>}
      {maj && <p className="mt-2 text-[13px] text-ink-muted">{maj}</p>}
    </header>
  );
}

/** Classes d'un titre de section dans une page de contenu (h2 de la maquette). */
export const H2_NUIT = "text-[clamp(26px,2.6vw,34px)] font-extrabold leading-[1.05] tracking-[-0.02em] text-ink";

/** Autres guides, en bascule sous l'en-tête d'un guide. */
export const GUIDES_BASCULE = [
  { href: "/guides/debuter", libelle: "Débuter" },
  { href: "/guides/deckbuilding", libelle: "Construire son deck" },
  { href: "/guides/domaines", libelle: "Les 6 domaines" },
  { href: "/guides/jouer-en-ligne", libelle: "Jouer en ligne" },
];

export function BasculeGuides({ courant, t }: { courant: string; t: (s: string) => string }) {
  return (
    <nav aria-label={t("Autres guides")} className="mt-6 flex flex-wrap gap-2">
      {GUIDES_BASCULE.map((g) => (
        <Link
          key={g.href}
          href={g.href}
          aria-current={g.href === courant ? "page" : undefined}
          className={`flex h-[38px] items-center border px-3.5 text-sm ${g.href === courant ? "border-arcane bg-arcane/10 text-ink" : "border-hairline text-ink-secondary hover:border-arcane/50"}`}
        >
          {t(g.libelle)}
        </Link>
      ))}
    </nav>
  );
}

/**
 * Corps d'un guide : sommaire collant à gauche, texte à droite, guide précédent et
 * suivant en bas. Chaque section du guide porte l'id donné dans `sections`.
 */
export function GuideCorps({
  courant,
  sections,
  t,
  children,
}: {
  courant: string;
  sections: { id: string; titre: string }[];
  t: (s: string) => string;
  children: ReactNode;
}) {
  const i = GUIDES_BASCULE.findIndex((g) => g.href === courant);
  const av = GUIDES_BASCULE[i - 1];
  const ap = GUIDES_BASCULE[i + 1];
  return (
    <div className="mt-10 grid items-start gap-14 lg:grid-cols-[230px_minmax(0,1fr)]">
      <nav aria-label={t("Sommaire")} className="sticky top-5 hidden text-sm lg:block">
        <p className="mb-2 font-semibold text-ink-muted">{t("Dans ce guide")}</p>
        {sections.map((s) => (
          <a key={s.id} href={`#${s.id}`} className="block border-l-2 border-hairline py-1.5 pl-3 leading-tight text-ink-secondary hover:border-arcane hover:text-ink">
            {t(s.titre)}
          </a>
        ))}
      </nav>
      <div className="max-w-[780px] min-w-0">
        {children}
        <div className="mt-5 flex justify-between gap-3 border-t border-hairline pt-6">
          {av ? <SuiteLien href={av.href} sens={t("Guide précédent")} titre={t(av.libelle)} /> : <span />}
          {ap && <SuiteLien href={ap.href} sens={t("Guide suivant")} titre={t(ap.libelle)} droite />}
        </div>
      </div>
    </div>
  );
}

function SuiteLien({ href, sens, titre, droite }: { href: string; sens: string; titre: string; droite?: boolean }) {
  return (
    <Link href={href} className={`min-w-0 flex-1 bg-surface px-[18px] py-3.5 hover:outline hover:outline-1 hover:outline-arcane ${droite ? "text-right" : ""}`}>
      <small className="block text-[13px] text-ink-muted">{sens}</small>
      <b className="text-[17px]">{titre}</b>
    </Link>
  );
}
