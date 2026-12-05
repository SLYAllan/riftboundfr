"use client";

import Link from "@/components/lien";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState, useRef, useEffect } from "react";
import { Menu, X, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { UserMenu } from "@/components/user-menu";
import { Notifications } from "@/components/notifications";
import { useLangue, useT } from "@/components/i18n-provider";
import { PREFIXE_EN, sansPrefixe } from "@/lib/i18n";


const mainLinks = [
  { href: "/tier-list", label: "Tier List" },
  { href: "/meta", label: "Méta" },
  { href: "/legendes", label: "Légendes" },
  { href: "/decks", label: "Decks" },
  { href: "/guides", label: "Guides" },
  { href: "/tournois", label: "Tournois" },
  { href: "/articles", label: "Articles" },
  { href: "/profil/overlay", label: "Overlay" },
  { href: "/boutique", label: "Boutique" },
];

const outilsLinks = [
  { href: "/cartes", label: "Cartes" },
  { href: "/deckbuilder", label: "Deckbuilder" },
  { href: "/collection", label: "Ma collection" },
  { href: "/outils/regles", label: "Chercher une règle" },
  { href: "/outils/tier-list", label: "Créer une tier list" },
];

// Fond neutre sous un texte coloré : un `bg-arcane/5` sous `text-arcane` mettait
// la teinte des deux côtés, ce que la charte du site interdit.
const navigationActive = "bg-surface-raised text-arcane";

/**
 * Rechargement complet plutôt que navigation client : changer de langue change
 * tout ce que le serveur a rendu, y compris les métadonnées et le `lang` de la
 * page. Un lien brut est ici plus sûr qu'un composant Link.
 */
function SelecteurLangue({ chemin, compact = false }: { chemin: string; compact?: boolean }) {
  const langue = useLangue();
  const nu = chemin === "/" ? "" : chemin;
  return (
    <div className={cn("flex items-center gap-0.5 rounded-lg border border-hairline p-0.5", compact && "w-max")}>
      {([
        // Le drapeau vient de `public/img/flags/`, comme les pays des tournois : les
        // emojis drapeaux ne s'affichent pas sous Windows, ils y sortent en lettres.
        // Le code de langue reste écrit à côté — un drapeau ne dit pas une langue,
        // et « GB » ne veut pas dire « English » pour tout le monde.
        { code: "fr", drapeau: "fr", nom: "Français", href: nu || "/" },
        { code: "en", drapeau: "gb", nom: "English", href: `${PREFIXE_EN}${nu}` },
      ] as const).map((l) => (
        <a
          key={l.code}
          href={l.href}
          hrefLang={l.code}
          lang={l.code}
          title={l.nom}
          aria-current={langue === l.code ? "true" : undefined}
          className={cn(
            "flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-md px-1.5 text-xs font-bold uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-arcane",
            langue === l.code ? "bg-arcane text-canvas" : "text-ink-muted hover:text-ink",
          )}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/img/flags/${l.drapeau}.svg`}
            alt=""
            width={18}
            height={12}
            className="h-3 w-[18px] shrink-0 rounded-[2px] object-cover"
          />
          {l.code}
        </a>
      ))}
    </div>
  );
}

export function Navbar({ chemin = "/", boutique = false }: { chemin?: string; boutique?: boolean }) {
  // Boutique fermée, son lien n'existe pas pour le public (réglage de l'admin).
  const liensPrincipaux = boutique ? mainLinks : mainLinks.filter((l) => l.href !== "/boutique");
  const pathname = sansPrefixe(usePathname());
  const t = useT();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [outilsOpen, setOutilsOpen] = useState(false);
  const outilsRef = useRef<HTMLDivElement>(null);
  const outilsBoutonRef = useRef<HTMLButtonElement>(null);
  const boutonMobileRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (outilsRef.current && !outilsRef.current.contains(e.target as Node)) setOutilsOpen(false);
    };
    const keyHandler = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (outilsOpen) {
          setOutilsOpen(false);
          outilsBoutonRef.current?.focus();
        }
        if (mobileOpen) {
          setMobileOpen(false);
          boutonMobileRef.current?.focus();
        }
      }
    };
    document.addEventListener("mousedown", handler);
    document.addEventListener("keydown", keyHandler);
    return () => {
      document.removeEventListener("mousedown", handler);
      document.removeEventListener("keydown", keyHandler);
    };
  }, [mobileOpen, outilsOpen]);

  if (pathname.startsWith("/admin")) return null;

  const isOutilsActive = outilsLinks.some((l) => pathname.startsWith(l.href));

  return (
    <header data-chrome="site" className="sticky top-0 z-50 glass border-b border-hairline">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        {/* shrink-0 : à 1024 px, la rangée de liens écrasait le logo à 0 px de large (mesuré le 5 décembre 2026). */}
        <Link href="/" className="flex min-h-11 shrink-0 items-center gap-2 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-arcane">
          <Image src="/logorbfr.png" alt="Riftbound France" width={224} height={112} className="h-8 w-auto" priority />
        </Link>

        {/* La barre complète mesure 926 px : à 768 px (le seuil `md`) elle sortait de
            l'écran et poussait TOUTE la page de 182 px vers la droite, sur chaque
            page du site. Mesuré au balayage responsive du 24 août. Elle n'apparaît
            donc qu'à partir de 1024 px, le menu déroulant prend le relais en dessous. */}
        <div className="hidden items-center gap-1 lg:flex">
          {/* Outils dropdown */}
          <div
            ref={outilsRef}
            className="relative"
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) setOutilsOpen(false);
            }}
          >
            <button
              ref={outilsBoutonRef}
              onClick={() => setOutilsOpen(!outilsOpen)}
              aria-expanded={outilsOpen}
              className={cn(
                "flex min-h-11 items-center gap-1 rounded-lg px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-arcane",
                isOutilsActive ? navigationActive : "text-ink-secondary hover:bg-surface-raised hover:text-ink"
              )}
            >
              {t("Outils")}
              <ChevronDown size={14} className={cn("transition-transform", outilsOpen && "rotate-180")} />
            </button>
            {outilsOpen && (
              <div className="menu-deroulant absolute left-0 top-full mt-1 w-44 origin-top-left rounded-xl border border-hairline bg-surface p-1 shadow-xl">
                {outilsLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setOutilsOpen(false)}
                    aria-current={pathname.startsWith(link.href) ? "page" : undefined}
                    className={cn(
                      "flex min-h-11 items-center rounded-lg px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-arcane",
                      pathname.startsWith(link.href)
                        ? navigationActive
                        : "text-ink-secondary hover:text-ink hover:bg-surface-raised"
                    )}
                  >
                    {t(link.label)}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {liensPrincipaux.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={pathname.startsWith(link.href) ? "page" : undefined}
              className={cn(
                // px-1.5 jusqu'à xl : avec « Boutique », px-3 faisait déborder la barre de 50 px à 1024 px (mesuré le 5 décembre 2026).
                "flex min-h-11 items-center whitespace-nowrap rounded-lg px-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-arcane xl:px-3",
                pathname.startsWith(link.href)
                  ? navigationActive
                  : "text-ink-secondary hover:bg-surface-raised hover:text-ink"
              )}
            >
              {t(link.label)}
            </Link>
          ))}
          <div className="ml-2 flex items-center gap-2 border-l border-hairline pl-3">
            <SelecteurLangue chemin={chemin} />
            <Notifications />
            <UserMenu />
          </div>
        </div>

        {/* Sous `lg`, la cloche vit dans la BARRE, pas dans le panneau déroulant :
            celui-ci porte `overflow-y-auto`, qui rognait le panneau des
            notifications et ajoutait une barre de défilement horizontale. Elle est
            aussi mieux là : on voit qu'on a du neuf sans ouvrir le menu. */}
        <div className="flex items-center gap-1 lg:hidden">
          <Notifications />
          <button
          ref={boutonMobileRef}
          onClick={() => setMobileOpen(!mobileOpen)}
          className="-mr-2 flex h-11 w-11 items-center justify-center rounded-lg text-ink-secondary hover:bg-surface-raised hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-arcane lg:hidden"
          aria-label={mobileOpen ? t("Fermer le menu") : t("Ouvrir le menu")}
          aria-expanded={mobileOpen}
          // Pas d'aria-controls : le panneau n'existe dans le DOM que lorsqu'il est
          // ouvert, la référence pointait donc dans le vide sur toutes les pages.
          // aria-expanded + le panneau juste après le bouton suffisent.
        >
          {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </nav>

      {mobileOpen && (
        <nav id="mobile-menu" aria-label={t("Menu de navigation")} className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-hairline px-4 py-4 lg:hidden glass">
          <p className="px-3 pb-1 text-xs font-semibold uppercase tracking-wider text-ink-muted">{t("Outils")}</p>
          <div className="grid grid-cols-2 gap-1">
            {outilsLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                aria-current={pathname.startsWith(link.href) ? "page" : undefined}
                className={cn(
                  "flex min-h-11 items-center rounded-lg px-3 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-arcane",
                  pathname.startsWith(link.href) ? navigationActive : "text-ink-secondary hover:bg-surface-raised hover:text-ink"
                )}
              >
                {t(link.label)}
              </Link>
            ))}
          </div>
          <div className="my-2 border-t border-hairline" />
          <div className="grid grid-cols-2 gap-1">
            {liensPrincipaux.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                aria-current={pathname.startsWith(link.href) ? "page" : undefined}
                className={cn(
                  "flex min-h-11 items-center rounded-lg px-3 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-arcane",
                  pathname.startsWith(link.href) ? navigationActive : "text-ink-secondary hover:bg-surface-raised hover:text-ink"
                )}
              >
                {t(link.label)}
              </Link>
            ))}
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-3 border-t border-hairline pt-3 px-3">
            <UserMenu />
            <SelecteurLangue chemin={chemin} compact />
          </div>
        </nav>
      )}
    </header>
  );
}
