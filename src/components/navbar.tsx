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


type Lien = { href: string; label: string };
type Groupe = { label: string; liens: Lien[] };

// Onze entrées ne tenaient plus (41 px de marge à 1024 px, boutique fermée). Rangées le
// 8 décembre 2026 sur les pages vues GA4 de 28 jours : Decks 34 %, Légendes 28 %,
// Cartes 19 %, Guides 4 % restent en vue ; Tier List, Méta et Articles (moins de 2 %
// chacun) passent dans Compétition. Tournois et Overlay restent dehors : choix d'Allan.
const barre: (Lien | Groupe)[] = [
  { href: "/decks", label: "Decks" },
  { href: "/legendes", label: "Légendes" },
  { href: "/cartes", label: "Cartes" },
  { href: "/guides", label: "Guides" },
  { href: "/tournois", label: "Tournois" },
  {
    label: "Compétition",
    liens: [
      { href: "/tier-list", label: "Tier List" },
      { href: "/meta", label: "Méta" },
      { href: "/articles", label: "Articles" },
    ],
  },
  {
    label: "Outils",
    liens: [
      { href: "/deckbuilder", label: "Deckbuilder" },
      { href: "/collection", label: "Ma collection" },
      { href: "/outils/regles", label: "Chercher une règle" },
      { href: "/outils/tier-list", label: "Créer une tier list" },
    ],
  },
  { href: "/profil/overlay", label: "Overlay" },
  { href: "/boutique", label: "Boutique" },
];

const estGroupe = (e: Lien | Groupe): e is Groupe => "liens" in e;

// Fond neutre sous un texte coloré : un `bg-arcane/5` sous `text-arcane` mettait
// la teinte des deux côtés, ce que la charte du site interdit.
const navigationActive = "bg-surface-raised text-arcane";
// Barre du bureau, comme la maquette Nuit : texte clair, la page en cours soulignée d'aqua.
const lienBarre = (actif: boolean) =>
  cn(
    "flex min-h-11 items-center whitespace-nowrap border-b-2 px-1 text-sm font-medium xl:text-[15px] text-ink transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-arcane",
    actif ? "border-arcane" : "border-transparent hover:border-hairline-strong",
  );

/**
 * Rechargement complet plutôt que navigation client : changer de langue change
 * tout ce que le serveur a rendu, y compris les métadonnées et le `lang` de la
 * page. Un lien brut est ici plus sûr qu'un composant Link.
 */
/** `autreSeulement` : un seul bouton, vers l'autre langue. Les deux côte à côte prenaient 100 px de la barre. */
function SelecteurLangue({ chemin, compact = false, autreSeulement = false }: { chemin: string; compact?: boolean; autreSeulement?: boolean }) {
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
      ] as const).filter((l) => !autreSeulement || l.code !== langue).map((l) => (
        <a
          key={l.code}
          href={l.href}
          hrefLang={l.code}
          lang={l.code}
          title={l.nom}
          aria-current={langue === l.code ? "true" : undefined}
          className={cn(
            "flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-md px-1.5 text-xs font-bold uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-arcane",
            // Langue en cours sur fond neutre : en aqua, elle volait la vedette au bouton de connexion.
            langue === l.code ? "bg-surface-raised text-ink" : "text-ink-secondary hover:text-ink",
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

const lienMenu = (actif: boolean) =>
  cn(
    "flex min-h-11 items-center rounded-lg px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-arcane",
    actif ? navigationActive : "text-ink hover:bg-surface-raised",
  );

/** Un menu de la barre du bureau : se ferme au clic dehors, sur Échap (le focus revient au bouton) et quand le focus le quitte. */
function MenuBarre({ groupe, pathname }: { groupe: Groupe; pathname: string }) {
  const t = useT();
  const [ouvert, setOuvert] = useState(false);
  const boite = useRef<HTMLDivElement>(null);
  const bouton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!ouvert) return;
    const clic = (e: MouseEvent) => {
      if (boite.current && !boite.current.contains(e.target as Node)) setOuvert(false);
    };
    const touche = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOuvert(false);
      bouton.current?.focus();
    };
    document.addEventListener("mousedown", clic);
    document.addEventListener("keydown", touche);
    return () => {
      document.removeEventListener("mousedown", clic);
      document.removeEventListener("keydown", touche);
    };
  }, [ouvert]);

  return (
    <div
      ref={boite}
      className="relative"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOuvert(false);
      }}
    >
      <button
        ref={bouton}
        onClick={() => setOuvert(!ouvert)}
        aria-expanded={ouvert}
        className={cn(lienBarre(groupe.liens.some((l) => pathname.startsWith(l.href))), "gap-1")}
      >
        {t(groupe.label)}
        <ChevronDown size={14} className={cn("transition-transform", ouvert && "rotate-180")} />
      </button>
      {ouvert && (
        <div className="menu-deroulant absolute left-0 top-full mt-1 w-48 origin-top-left rounded-xl border border-hairline bg-surface p-1 shadow-xl">
          {groupe.liens.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOuvert(false)}
              aria-current={pathname.startsWith(link.href) ? "page" : undefined}
              className={lienMenu(pathname.startsWith(link.href))}
            >
              {t(link.label)}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export function Navbar({ chemin = "/", boutique = false }: { chemin?: string; boutique?: boolean }) {
  // Boutique fermée, son lien n'existe pas pour le public (réglage de l'admin).
  const entrees = boutique ? barre : barre.filter((e) => estGroupe(e) || e.href !== "/boutique");
  const pathname = sansPrefixe(usePathname());
  const t = useT();
  const [mobileOpen, setMobileOpen] = useState(false);
  const boutonMobileRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!mobileOpen) return;
    const keyHandler = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMobileOpen(false);
      boutonMobileRef.current?.focus();
    };
    document.addEventListener("keydown", keyHandler);
    return () => document.removeEventListener("keydown", keyHandler);
  }, [mobileOpen]);

  if (pathname.startsWith("/admin")) return null;

  const liensMobile = (liens: Lien[]) => (
    <div className="grid grid-cols-2 gap-1">
      {liens.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          onClick={() => setMobileOpen(false)}
          aria-current={pathname.startsWith(link.href) ? "page" : undefined}
          className={lienMenu(pathname.startsWith(link.href))}
        >
          {t(link.label)}
        </Link>
      ))}
    </div>
  );

  return (
    <header data-chrome="site" className="sticky top-0 z-50 glass">
      <nav className="mx-auto flex h-[76px] max-w-7xl items-center justify-between gap-8 px-4 sm:px-6">
        {/* shrink-0 : à 1024 px, la rangée de liens écrasait le logo à 0 px de large (mesuré le 5 décembre 2026). */}
        <Link href="/" className="flex min-h-11 shrink-0 items-center gap-2 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-arcane">
          <Image src="/logorbfr.png" alt="Riftbound France" width={224} height={112} className="h-8 w-auto" priority />
        </Link>

        {/* La barre complète mesure 926 px : à 768 px (le seuil `md`) elle sortait de
            l'écran et poussait TOUTE la page de 182 px vers la droite, sur chaque
            page du site. Mesuré au balayage responsive du 24 août. Elle n'apparaît
            donc qu'à partir de 1024 px, le menu déroulant prend le relais en dessous. */}
        {/* Serré jusqu'à xl : la boutique ouverte ajoute un lien, et à 1024 px la barre en 15 px débordait. */}
        <div className="hidden flex-1 items-center gap-2.5 lg:flex xl:gap-5">
          {entrees.map((e) =>
            estGroupe(e) ? (
              <MenuBarre key={e.label} groupe={e} pathname={pathname} />
            ) : (
              <Link key={e.href} href={e.href} aria-current={pathname.startsWith(e.href) ? "page" : undefined} className={lienBarre(pathname.startsWith(e.href))}>
                {t(e.label)}
              </Link>
            ),
          )}

          <div className="ml-auto flex items-center gap-2">
            <SelecteurLangue chemin={chemin} autreSeulement />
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
          className="-mr-2 flex h-11 w-11 items-center justify-center rounded-lg text-ink hover:bg-surface-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-arcane lg:hidden"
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
        <nav id="mobile-menu" aria-label={t("Menu de navigation")} className="max-h-[calc(100dvh-5rem)] overflow-y-auto border-t border-hairline px-4 py-4 lg:hidden glass">
          {/* Mêmes groupes que la barre du bureau : les liens directs d'abord, puis chaque menu sous son titre. */}
          {liensMobile(entrees.filter((e): e is Lien => !estGroupe(e)))}
          {entrees.filter(estGroupe).map((g) => (
            <div key={g.label} className="mt-2 border-t border-hairline pt-2">
              <p className="px-3 pb-1 text-xs font-semibold uppercase tracking-wider text-ink-muted">{t(g.label)}</p>
              {liensMobile(g.liens)}
            </div>
          ))}
          {/* Les liens du compte s'alignent sur ceux du menu : sans marge propre ici, ils
              ont déjà la leur. La barre fait 76 px (Nuit) : avec 4rem, le bas du
              panneau passait 10 px sous l'écran et coupait le sélecteur de langue. */}
          <div className="mt-2 border-t border-hairline pt-3">
            <UserMenu enLigne />
            <div className="mt-2 px-3">
              <SelecteurLangue chemin={chemin} compact />
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
