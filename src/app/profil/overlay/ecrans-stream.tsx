"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AlertTriangle, Check, Copy, Download, Eye, EyeOff, Plus, RotateCw, Upload, X } from "lucide-react";
import { CASTER_TEXTE_MAX, CASTERS_MAX, CLE_URL_MEDIA, COUPE_MAX, JOUEURS_MAX, MANUEL_MAX, TYPES_IMAGE, type Caster, type GenreMedia, type OverlayStateData, type PatchOverlay } from "@/lib/overlay";
import { deckColleAuJoueur, type Decklist } from "@/lib/overlay-decklist";
import type { ReponseMetagame } from "@/lib/overlay-metagame";
import type { LegendeOverlay } from "@/hooks/use-listes-overlay";
import { useNomsZh } from "@/hooks/use-noms-zh";
import { useT } from "@/components/i18n-provider";

/** Les classes des boutons et des champs du tableau de bord : les écrans gardent le même air. */
export interface ClassesTableau {
  plein: string;
  vide: string;
  danger: string;
  champ: string;
}

type Media = {
  state: OverlayStateData;
  envoyerMedia: (genre: GenreMedia, fichier: File) => Promise<void>;
  retirerMedia: (genre: GenreMedia) => Promise<void>;
  envoi: GenreMedia | null;
  erreurMedia: { genre: GenreMedia; texte: string } | null;
  classes: ClassesTableau;
};

/**
 * Les écrans du stream (casters, decklist, metagame) : un lien OBS chacun, leur décor,
 * et ce qu'ils affichent. Monté par `overlay-dashboard.tsx`, qui garde l'état, la file
 * d'envoi et l'envoi des images : ce fichier n'écrit que des patchs.
 */
export function EcransStream({
  update,
  token,
  urlOverlay,
  legendes,
  ...media
}: Media & {
  update: (patch: PatchOverlay) => void;
  token: string;
  /** L'adresse de l'overlay du match, préfixe de langue compris : les écrans en dérivent. */
  urlOverlay: string;
  /** Les Légendes déjà chargées par le tableau de bord, pour la saisie à la main du metagame. */
  legendes: LegendeOverlay[];
}) {
  const t = useT();
  const { state, classes } = media;
  const metagame = state.ecrans.metagame;
  // Un patch d'écran remplace `metagame` en entier : on repart toujours de l'état courant.
  const majMetagame = (p: Partial<OverlayStateData["ecrans"]["metagame"]>) => update({ ecrans: { metagame: { ...metagame, ...p } } });
  const casters = state.ecrans.casters;
  // Quatre lignes toujours là : on remplit celle qu'on veut, une ligne vide ne fait pas de plaque.
  const lignes: Caster[] = Array.from({ length: CASTERS_MAX }, (_, i) => casters.liste[i] ?? { nom: "", detail: "" });
  const majCaster = (i: number, champ: keyof Caster, valeur: string) =>
    update({ ecrans: { casters: { visible: casters.visible, liste: lignes.map((c, j) => (j === i ? { ...c, [champ]: valeur } : c)) } } });

  return (
    <details className="group rounded-xl border border-hairline bg-surface">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-lg font-semibold">
        <span>{t("Écrans du stream")}</span>
        <span className="text-sm font-normal text-ink-muted">{t("Optionnel")}</span>
      </summary>
      <div className="space-y-4 border-t border-hairline p-4">
        <p className="text-pretty text-sm text-ink-secondary">
          {t("Chaque écran a son lien : dans OBS, une source Navigateur de 1920 × 1080 par écran. Rangez-les dans vos scènes : l’animation se joue quand la source passe à l’antenne.")}
        </p>

        <BlocEcran
          titre={t("Bandeau des casters")}
          liens={[{ url: `${urlOverlay}/casters`, suivi: "copie_lien_casters" }]}
          genre="plaqueCaster"
          gabarit="/stream/gabarit_caster.psd"
          aideDecor={t("Un bandeau à vous ? Partez du gabarit (652 × 132) : le logo, le nom et la seconde ligne se posent dessus.")}
          {...media}
        >
          <div className="space-y-2">
            {lignes.map((c, i) => (
              <div key={i} className="flex flex-wrap gap-2">
                <input
                  value={c.nom}
                  onChange={(e) => majCaster(i, "nom", e.target.value)}
                  maxLength={CASTER_TEXTE_MAX}
                  placeholder={`${t("Caster")} ${i + 1}`}
                  aria-label={`${t("Nom du caster")} ${i + 1}`}
                  className={`${classes.champ} min-w-[12rem] flex-1`}
                />
                <input
                  value={c.detail}
                  onChange={(e) => majCaster(i, "detail", e.target.value)}
                  maxLength={CASTER_TEXTE_MAX}
                  placeholder={t("Pseudo ou rôle (facultatif)")}
                  aria-label={`${t("Seconde ligne du caster")} ${i + 1}`}
                  className={`${classes.champ} min-w-[12rem] flex-1`}
                />
              </div>
            ))}
          </div>
          <button
            onClick={() => update({ ecrans: { casters: { visible: !casters.visible, liste: lignes } } })}
            className={`${classes.plein} mt-3 min-w-[9rem]`}
          >
            {casters.visible ? <EyeOff size={15} aria-hidden /> : <Eye size={15} aria-hidden />}
            {casters.visible ? t("Masquer") : t("Afficher")}
          </button>
          <p className="mt-2 text-xs text-ink-muted">
            {t("Le logo du tournoi se pose dans l’hexagone. Un caster seul s’affiche en bas à gauche ; à plusieurs, ils se partagent la largeur, un sous chacun.")}
          </p>
        </BlocEcran>

        <BlocEcran
          titre={t("Decklists")}
          liens={[
            { libelle: `${t("Joueur")} 1`, url: `${urlOverlay}/decklist?joueur=1`, suivi: "copie_lien_decklist" },
            { libelle: `${t("Joueur")} 2`, url: `${urlOverlay}/decklist?joueur=2`, suivi: "copie_lien_decklist" },
          ]}
          genre="fondDecklist"
          gabarit="/stream/gabarit_decklist.psd"
          aideDecor={t("Un fond à vous ? Partez du gabarit (1920 × 1080) : les cartes, le pseudo et le logo se posent dessus.")}
          {...media}
        >
          <p className="text-pretty text-sm text-ink-secondary">
            {t("Collez la decklist de chaque joueur dans « Cartes à l’écran », puis « Charger » : elle part aussi sur cet écran.")}
          </p>
          <ul className="mt-2 space-y-2">
            {([0, 1] as const).map((i) => (
              <EtatDeck key={i} token={token} joueur={i} deck={state.players[i].deck ?? ""} legendName={state.players[i].legendName} nom={state.players[i].name} classes={classes} />
            ))}
          </ul>
        </BlocEcran>

        <BlocEcran
          titre={t("Metagame du tournoi")}
          liens={[{ url: `${urlOverlay}/metagame`, suivi: "copie_lien_metagame" }]}
          genre="fondMetagame"
          gabarit="/stream/gabarit_metagame.psd"
          aideDecor={t("Un fond à vous ? Partez du gabarit (1920 × 1080) : le titre, les colonnes des Légendes et le total se posent dessus.")}
          {...media}
        >
          <div className="flex flex-wrap gap-3 text-sm">
            <label className="block min-w-[14rem] flex-1">
              <span className="mb-1 block text-xs text-ink-muted">{t("Titre")}</span>
              <input value={metagame.titre} onChange={(e) => majMetagame({ titre: e.target.value })} maxLength={120} className={classes.champ} />
            </label>
            <label className="block w-32">
              <span className="mb-1 block text-xs text-ink-muted">{t("Taille du Top")}</span>
              <input
                type="number"
                min={0}
                max={COUPE_MAX}
                value={metagame.coupe}
                onChange={(e) => majMetagame({ coupe: Math.max(0, Math.min(COUPE_MAX, Math.round(Number(e.target.value) || 0))) })}
                className={classes.champ}
              />
            </label>
          </div>
          <p className="mt-1 text-xs text-ink-muted">{t("0 : la taille du Top donnée par le tournoi. Elle sert à la conversion, montrée à la fin des rondes suisses.")}</p>
          <label className="mt-3 block text-sm">
            <span className="mb-1 block text-xs text-ink-muted">{t("Lien du tournoi (locator UVS)")}</span>
            <input
              value={metagame.lienTournoi}
              onChange={(e) => majMetagame({ lienTournoi: e.target.value })}
              placeholder="https://locator.riftbound.uvsgames.com/events/…"
              maxLength={2048}
              className={classes.champ}
            />
          </label>
          <p className="mt-1 text-xs text-ink-muted">
            {t("Les Légendes viennent du logiciel officiel des tournois, si les decks y ont été déposés. Sinon, remplissez la répartition à la main ci-dessous.")}
          </p>
          <EtatMetagame token={token} reglages={metagame} classes={classes} />
          <SaisieMetagame lignes={metagame.manuel} legendes={legendes} onChange={(manuel) => majMetagame({ manuel })} classes={classes} />
        </BlocEcran>
      </div>
    </details>
  );
}

/**
 * D'où viennent les chiffres de l'écran metagame, relus sur la même route que lui : le
 * tournoi (avec l'heure du relevé) ou la saisie à la main, et l'erreur s'il y en a une.
 */
function EtatMetagame({ token, reglages, classes }: { token: string; reglages: OverlayStateData["ecrans"]["metagame"]; classes: ClassesTableau }) {
  const t = useT();
  const [etat, setEtat] = useState<{ cle: string; donnees: ReponseMetagame | null; erreur: string | null } | null>(null);
  const [essai, setEssai] = useState(0);
  const cle = JSON.stringify(reglages);
  useEffect(() => {
    const controleur = new AbortController();
    // Après un clic sur « Actualiser », la première lecture force une relève du tournoi :
    // sans ça, le serveur rendait la même minute de mémoire et l'heure ne bougeait pas.
    let forcer = essai > 0;
    const lire = () =>
      fetch(`/api/overlay/${token}/metagame${forcer ? "?frais=1" : ""}`, { cache: "no-store", signal: controleur.signal })
        .finally(() => { forcer = false; })
        .then(async (r) => {
          const corps: unknown = await r.json().catch(() => null);
          const d = corps as ReponseMetagame | null;
          if (r.ok && d && Array.isArray(d.lignes) && typeof d.total === "number") setEtat({ cle, donnees: d, erreur: null });
          else setEtat({ cle, donnees: null, erreur: (corps as { error?: string } | null)?.error ?? `${t("Lecture du metagame impossible")} (${r.status})` });
        })
        .catch((e: unknown) => {
          if ((e as Error).name !== "AbortError") setEtat({ cle, donnees: null, erreur: t("Lecture du metagame impossible") });
        });
    // Une seconde après un réglage : il vient de partir par la file de sauvegarde.
    const premier = setTimeout(lire, 1000);
    const suivants = setInterval(lire, 30_000);
    return () => {
      clearTimeout(premier);
      clearInterval(suivants);
      controleur.abort();
    };
  }, [token, cle, essai, t]);

  const actualiser = (
    <button onClick={() => setEssai((n) => n + 1)} className={classes.vide}>
      <RotateCw size={15} aria-hidden />
      {t("Actualiser")}
    </button>
  );
  if (!etat || etat.cle !== cle) return <p className="mt-3 text-sm text-ink-muted">{t("lecture du metagame…")}</p>;
  if (!etat.donnees) {
    return (
      <p role="alert" className="mt-3 flex flex-wrap items-center gap-2 text-sm text-error-light">
        <AlertTriangle size={14} aria-hidden />
        {etat.erreur}
        {actualiser}
      </p>
    );
  }
  const d = etat.donnees;
  const heure = d.releveLe ? new Date(d.releveLe).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : null;
  return (
    <div className="mt-3 space-y-1 text-sm">
      <p className="flex flex-wrap items-center gap-2 text-ink-secondary">
        {d.source === "uvs" ? `${t("Relevé du tournoi à")} ${heure}` : t("Saisie à la main")} · {d.total} {t("joueurs")}
        {d.inconnues > 0 && ` · ${d.inconnues} ${t("Légendes inconnues")}`}
        {actualiser}
      </p>
      {d.erreur && (
        <p role="alert" className="flex items-start gap-1.5 text-xs text-warning">
          <AlertTriangle size={14} className="mt-px shrink-0" aria-hidden />
          {d.source === "uvs" ? `${t("Dernière relève en échec, l’écran garde les chiffres de")} ${heure} : ${d.erreur}` : d.erreur}
        </p>
      )}
    </div>
  );
}

/** La répartition à la main : une Légende et son nombre de joueurs par ligne. */
function SaisieMetagame({ lignes, legendes, onChange, classes }: { lignes: OverlayStateData["ecrans"]["metagame"]["manuel"]; legendes: LegendeOverlay[]; onChange: (l: OverlayStateData["ecrans"]["metagame"]["manuel"]) => void; classes: ClassesTableau }) {
  const t = useT();
  const nomsZh = useNomsZh();
  // Une Légende déjà choisie ne revient pas dans la liste des autres lignes.
  const prises = new Set(lignes.map((l) => l.legende));
  const libres = legendes.filter((l) => !prises.has(l.name));
  return (
    <div className="mt-4 border-t border-hairline pt-3">
      <h4 className="text-sm font-semibold">{t("Répartition à la main")}</h4>
      <ul className="mt-2 space-y-2">
        {lignes.map((l, i) => (
          <li key={l.legende} className="flex items-center gap-2">
            <span className="min-w-0 flex-1 text-sm">{nomsZh(l.legende)}</span>
            {/* Dans une boîte : le `w-full` des champs du tableau de bord l'emportait sur une
                largeur posée à côté, et la ligne se cassait en trois. */}
            <div className="w-28 shrink-0">
              <input
                type="number"
                min={0}
                max={JOUEURS_MAX}
                value={l.joueurs}
                onChange={(e) => onChange(lignes.map((x, j) => (j === i ? { ...x, joueurs: Math.max(0, Math.min(JOUEURS_MAX, Math.round(Number(e.target.value) || 0))) } : x)))}
                aria-label={`${t("Joueurs")} : ${l.legende}`}
                className={classes.champ}
              />
            </div>
            <button onClick={() => onChange(lignes.filter((_, j) => j !== i))} aria-label={`${t("Retirer")} ${l.legende}`} className={classes.danger}>
              <X size={15} aria-hidden />
            </button>
          </li>
        ))}
      </ul>
      {lignes.length < MANUEL_MAX && (
        <select
          value=""
          onChange={(e) => e.target.value && onChange([...lignes, { legende: e.target.value, joueurs: 1 }])}
          aria-label={t("Ajouter une Légende")}
          className={`${classes.champ} mt-2`}
        >
          <option value="">{t("Ajouter une Légende…")}</option>
          {libres.map((l) => <option key={l.id} value={l.name}>{nomsZh(l.name)}</option>)}
        </select>
      )}
      <p className="mt-1 flex items-center gap-1.5 text-xs text-ink-muted">
        <Plus size={13} aria-hidden />
        {t("Sert quand aucun lien de tournoi n’est collé, ou tant que le tournoi n’a rien rendu.")}
      </p>
    </div>
  );
}

type ReponseDecklist = Decklist & { pseudo: string };

function estDecklist(v: unknown): v is ReponseDecklist {
  const d = v as ReponseDecklist;
  return !!d && Array.isArray(d.cartes) && Array.isArray(d.terrains) && Array.isArray(d.runes) && Array.isArray(d.manquantes);
}

/**
 * Ce que l'écran decklist montrera pour un joueur : la Légende lue, le nombre de cartes,
 * celles que la base ne connaît pas, et l'alerte d'un deck resté du match d'avant.
 * La requête part une seconde après le changement : le deck vient de partir par la file
 * de sauvegarde, et la route le relit en base.
 */
function EtatDeck({ token, joueur, deck, legendName, nom, classes }: { token: string; joueur: 0 | 1; deck: string; legendName: string; nom: string; classes: ClassesTableau }) {
  const t = useT();
  const [resultat, setResultat] = useState<{ deck: string; donnees: ReponseDecklist | null; erreur: string | null } | null>(null);
  const [essai, setEssai] = useState(0);
  useEffect(() => {
    if (!deck.trim()) return;
    const controleur = new AbortController();
    const minuteur = setTimeout(() => {
      fetch(`/api/overlay/${token}/decklist?joueur=${joueur + 1}`, { cache: "no-store", signal: controleur.signal })
        .then(async (r) => {
          const corps: unknown = await r.json().catch(() => null);
          if (r.ok && estDecklist(corps)) setResultat({ deck, donnees: corps, erreur: null });
          else setResultat({ deck, donnees: null, erreur: (corps as { error?: string } | null)?.error ?? `${t("Lecture du deck impossible")} (${r.status})` });
        })
        .catch((e: unknown) => {
          if ((e as Error).name !== "AbortError") setResultat({ deck, donnees: null, erreur: t("Lecture du deck impossible") });
        });
    }, 1000);
    return () => {
      clearTimeout(minuteur);
      controleur.abort();
    };
  }, [token, joueur, deck, essai, t]);

  const titre = <strong className="text-ink">{nom || `${t("Joueur")} ${joueur + 1}`}</strong>;
  if (!deck.trim()) return <li className="text-sm text-ink-muted">{titre} : {t("aucun deck chargé.")}</li>;
  const r = resultat?.deck === deck ? resultat : null;
  if (!r) return <li className="text-sm text-ink-muted">{titre} : {t("lecture du deck…")}</li>;
  if (r.erreur || !r.donnees) {
    return (
      <li role="alert" className="flex flex-wrap items-center gap-2 text-sm text-error-light">
        <AlertTriangle size={14} aria-hidden />
        {titre} : {r.erreur}
        <button onClick={() => setEssai((n) => n + 1)} className={classes.vide}>
          <RotateCw size={15} aria-hidden />
          {t("Réessayer")}
        </button>
      </li>
    );
  }
  const d = r.donnees;
  const total = d.cartes.length + d.terrains.length + d.runes.length;
  return (
    <li className="text-sm text-ink-secondary">
      {titre} : {d.legende?.nom ?? t("Légende absente du deck")} · {total} {t("cartes à l’écran")}
      {d.manquantes.length > 0 && (
        <p className="mt-1 flex items-start gap-1.5 text-xs text-warning">
          <AlertTriangle size={14} className="mt-px shrink-0" aria-hidden />
          {t("Introuvables, montrées avec leur nom :")} {d.manquantes.join(", ")}
        </p>
      )}
      {!deckColleAuJoueur(deck, legendName) && (
        <p className="mt-1 flex items-start gap-1.5 text-xs text-warning">
          <AlertTriangle size={14} className="mt-px shrink-0" aria-hidden />
          {t("Ce deck n’est pas celui de la Légende du joueur : c’est peut-être celui du match d’avant.")}
        </p>
      )}
    </li>
  );
}

/** Un écran : ses liens à copier, son décor (gabarit, envoi, retrait), puis ses réglages. */
function BlocEcran({
  titre,
  liens,
  genre,
  gabarit,
  aideDecor,
  state,
  envoyerMedia,
  retirerMedia,
  envoi,
  erreurMedia,
  classes,
  children,
}: Media & {
  titre: string;
  liens: { libelle?: string; url: string; suivi: string }[];
  genre: GenreMedia;
  gabarit: string;
  aideDecor: string;
  children: ReactNode;
}) {
  const t = useT();
  const [copie, setCopie] = useState<string | null>(null);
  const fichier = useRef<HTMLInputElement | null>(null);
  const envoye = state.event[CLE_URL_MEDIA[genre]];
  return (
    <section className="rounded-xl border border-hairline bg-surface p-4">
      <h3 className="font-semibold">{titre}</h3>
      {liens.map(({ libelle, url, suivi }) => (
        <div key={url} className="mt-2 flex flex-wrap items-center gap-2">
          {libelle && <span className="w-full text-xs text-ink-muted sm:w-20">{libelle}</span>}
          <code className="min-w-[240px] flex-1 truncate rounded-lg bg-surface-raised px-3 py-2 text-sm">{url}</code>
          <button
            data-suivi={suivi}
            onClick={() => {
              // « Copié » seulement si la copie a réussi : un navigateur qui refuse le
              // presse-papiers laissait croire le lien copié.
              navigator.clipboard.writeText(url).then(
                () => setCopie(url),
                () => setCopie(`echec:${url}`),
              );
              setTimeout(() => setCopie(null), 2000);
            }}
            className={`${classes.vide} min-w-[7.5rem]`}
          >
            {copie === url ? <Check size={15} aria-hidden /> : <Copy size={15} aria-hidden />}
            {copie === url ? t("Copié") : copie === `echec:${url}` ? t("Copie impossible") : t("Copier")}
          </button>
        </div>
      ))}
      <p role="status" aria-live="polite" className="sr-only">{copie?.startsWith("echec:") ? t("Copie impossible") : copie ? t("Copié") : ""}</p>

      <div className="mt-4">{children}</div>

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-hairline pt-3">
        <a href={gabarit} download className={classes.vide}>
          <Download size={15} aria-hidden />
          {t("Gabarit Photoshop")}
        </a>
        <input ref={fichier} type="file" accept={TYPES_IMAGE.join(",")} className="hidden" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void envoyerMedia(genre, f); }} />
        <button onClick={() => fichier.current?.click()} disabled={envoi !== null} className={classes.vide}>
          <Upload size={15} aria-hidden />
          {envoi === genre ? t("Envoi…") : t("Envoyer mon décor")}
        </button>
        {envoye && (
          <button onClick={() => void retirerMedia(genre)} className={classes.danger}>
            <X size={15} aria-hidden />
            {t("Retirer mon décor")}
          </button>
        )}
        <p className="w-full text-xs text-ink-muted">{aideDecor}</p>
        {erreurMedia?.genre === genre && (
          <p role="alert" className="flex w-full items-start gap-1.5 text-xs text-error-light">
            <AlertTriangle size={14} className="mt-px shrink-0" aria-hidden />
            {erreurMedia.texte}
          </p>
        )}
      </div>
    </section>
  );
}
