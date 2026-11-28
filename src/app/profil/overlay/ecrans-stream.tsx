"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AlertTriangle, Check, Copy, Download, Eye, EyeOff, RotateCw, Upload, X } from "lucide-react";
import { CASTER_TEXTE_MAX, CASTERS_MAX, CLE_URL_MEDIA, TYPES_IMAGE, type Caster, type GenreMedia, type OverlayStateData, type PatchOverlay } from "@/lib/overlay";
import { deckColleAuJoueur, type Decklist } from "@/lib/overlay-decklist";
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
  ...media
}: Media & {
  update: (patch: PatchOverlay) => void;
  token: string;
  /** L'adresse de l'overlay du match, préfixe de langue compris : les écrans en dérivent. */
  urlOverlay: string;
}) {
  const t = useT();
  const { state, classes } = media;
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
          titre={t("Plaques des casters")}
          liens={[{ url: `${urlOverlay}/casters`, suivi: "copie_lien_casters" }]}
          genre="plaqueCaster"
          gabarit="/stream/gabarit_caster.psd"
          aideDecor={t("Une plaque à vous ? Partez du gabarit (524 × 124) : elle se répète pour chaque caster.")}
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
            {t("Le logo du tournoi se pose dans l’emblème de la première plaque.")}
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
      </div>
    </details>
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
            onClick={() => { void navigator.clipboard.writeText(url); setCopie(url); setTimeout(() => setCopie(null), 1500); }}
            className={`${classes.vide} min-w-[7.5rem]`}
          >
            {copie === url ? <Check size={15} aria-hidden /> : <Copy size={15} aria-hidden />}
            {copie === url ? t("Copié") : t("Copier")}
          </button>
        </div>
      ))}
      <p role="status" aria-live="polite" className="sr-only">{copie ? t("Copié") : ""}</p>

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
