import Image from "next/image";
import type { ReactNode } from "react";
import { getBannerUrl, cadrageBanniere } from "@/lib/banners";
import { interdictionsParDate } from "@/lib/bans";
import { BoutonLien } from "@/components/bouton";
import { tr, langueCourante } from "@/lib/i18n-server";
import { etiquetteLocale } from "@/lib/i18n";

// Les pièces communes aux pages de deck : celle d'un deck de tournoi (/decks/[slug])
// et celle d'un deck de la communauté (/d/[code]). Chacune avait la sienne : quand la
// première a reçu la bannière de la Légende, ses chiffres et la colonne d'achat, la
// seconde est restée sur l'ancien titre nu.

const euros = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });

export type MorceauLigne = { cle: string; contenu: ReactNode };

export function EnTeteDeck({ legendName, titre, ligne, chiffres, children }: {
  legendName: string;
  titre: string;
  ligne: MorceauLigne[];
  chiffres: [string, string][];
  children?: ReactNode;
}) {
  // Ouverture de la maquette Nuit, la même que la fiche Légende : le nom court de la
  // Légende en très grand, l'illustration à droite en bichromie aqua, les chiffres en
  // ligne. Le titre complet du deck reste dans le h1 pour Google et les lecteurs
  // d'écran ; le dégradé est le voile permis sous un texte posé sur une illustration.
  const banniere = getBannerUrl(legendName);
  const nomCourt = legendName.split(",")[0].trim();
  return (
    <header className="relative isolate -mx-4 mt-4 overflow-clip border-b border-hairline px-4 pb-7 pt-16 sm:-mx-6 sm:px-6 sm:pt-20">
      {banniere && (
        <>
          <Image
            src={banniere}
            alt=""
            width={900}
            height={420}
            priority
            sizes="(max-width: 1024px) 100vw, 860px"
            style={{ objectPosition: cadrageBanniere(legendName) }} className="absolute inset-y-0 right-0 -z-20 h-full w-full object-cover grayscale contrast-125 lg:w-2/3"
          />
          <div className="absolute inset-y-0 right-0 -z-10 w-full bg-arcane/55 mix-blend-multiply lg:w-2/3" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-canvas via-canvas/80 to-transparent lg:via-canvas/30" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-canvas via-transparent to-transparent" />
        </>
      )}
      <h1 className="text-[clamp(56px,10vw,128px)] font-black leading-[0.9] tracking-[-0.03em] text-arcane">
        {nomCourt}
        <span className="sr-only"> : {titre}</span>
      </h1>
      {/* Texte courant et pas flex : en flex, un morceau trop long partait seul à
          la ligne avec son point devant, isolé. */}
      <p className="mt-4 max-w-3xl text-base leading-7 text-ink-secondary">
        {ligne.map(({ cle, contenu }, i) => (
          <span key={cle}>
            {i > 0 && <span aria-hidden="true" className="mx-2">&middot;</span>}
            {contenu}
          </span>
        ))}
      </p>
      <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
        {chiffres.map(([valeur, libelle]) => (
          <div key={libelle} className="flex items-baseline gap-1.5">
            <dd className="text-lg font-extrabold tabular-nums text-ink">{valeur}</dd>
            <dt className="text-sm text-ink-secondary">{libelle}</dt>
          </div>
        ))}
      </dl>
      {children}
      {/* Pas de bouton d'achat dans l'en-tête (Allan, 18 novembre) : il répétait
          celui de la colonne, juste à côté sur ordinateur, et la barre du bas sur
          téléphone. */}
    </header>
  );
}

/**
 * Chaque carte porte déjà son étiquette « Banni » dans la liste. Sans l'encadré, on
 * lisait le titre d'une liste gagnante et on partait la monter sans voir qu'elle ne
 * se jouait plus.
 */
export async function AvisInterdictions({ noms, jouee }: { noms: string[]; jouee: boolean }) {
  const interdictions = interdictionsParDate(noms);
  if (interdictions.length === 0) return null;
  const t = await tr();
  const locale = etiquetteLocale(await langueCourante());
  return (
    <p className="mt-4 max-w-3xl rounded-lg border border-red-500/30 bg-surface px-4 py-3 text-sm text-ink-secondary">
      <strong className="text-red-400">{t(interdictions.every((i) => i.aVenir) ? "Liste bientôt injouable." : "Liste injouable aujourd’hui.")}</strong>
      {interdictions.map(({ date, cartes, aVenir }) => (
        <span key={date}>
          {" "}{new Intl.ListFormat(locale, { type: "conjunction" }).format(cartes)}{" "}
          {aVenir
            ? t(cartes.length > 1 ? "seront interdites le" : "sera interdite le")
            : t(cartes.length > 1 ? "sont interdites depuis le" : "est interdite depuis le")} {t(date)}.
        </span>
      ))}
      {jouee && <>{" "}{t("La liste reste affichée telle qu’elle a été jouée.")}</>}
    </p>
  );
}

/** L'encart d'achat de la colonne, sur ordinateur. */
export async function EncartAchat({ total, lien }: { total: number; lien: string | null }) {
  if (!lien || total <= 0) return null;
  const t = await tr();
  return (
    <div className="hidden border border-hairline bg-surface p-5 lg:block">
      <div className="text-sm text-ink-muted">{t("À partir de")}</div>
      <div className="mt-1 text-4xl font-black leading-none tabular-nums text-corail">{euros.format(total)}</div>
      <BoutonLien href={lien} target="_blank" rel="sponsored nofollow noopener" variante="achat" className="mt-4 w-full"><span aria-hidden="true" className="logo-cardnexus size-5" />{t("Acheter ce deck")}</BoutonLien>
    </div>
  );
}

/** Téléphone : le bouton d'achat reste à portée de pouce pendant toute la liste. Un vrai lien, comme en haut. */
export async function BarreAchat({ total, lien }: { total: number; lien: string | null }) {
  if (!lien || total <= 0) return null;
  const t = await tr();
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-3 border-t border-hairline bg-surface-glass px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur lg:hidden">
      <div>
        <div className="text-xs text-ink-muted">{t("À partir de")}</div>
        <div className="text-lg font-black leading-tight tabular-nums text-corail">{euros.format(total)}</div>
      </div>
      <BoutonLien href={lien} target="_blank" rel="sponsored nofollow noopener" variante="achat"><span aria-hidden="true" className="logo-cardnexus size-5" />{t("Acheter ce deck")}</BoutonLien>
    </div>
  );
}
