"use client";
import { useRef, useState, type ReactNode } from "react";
import { AlertTriangle, Check, Copy, Download, Eye, EyeOff, Upload, X } from "lucide-react";
import { CASTER_TEXTE_MAX, CASTERS_MAX, CLE_URL_MEDIA, TYPES_IMAGE, type Caster, type GenreMedia, type OverlayStateData, type PatchOverlay } from "@/lib/overlay";
import { useT } from "@/components/i18n-provider";

/** Les classes des boutons et des champs du tableau de bord : les écrans gardent le même air. */
export interface ClassesTableau {
  plein: string;
  vide: string;
  danger: string;
  champ: string;
}

/**
 * Les écrans du stream (casters, decklist, metagame) : un lien OBS chacun, leur décor,
 * et ce qu'ils affichent. Monté par `overlay-dashboard.tsx`, qui garde l'état, la file
 * d'envoi et l'envoi des images : ce fichier n'écrit que des patchs.
 */
export function EcransStream({
  state,
  update,
  urlOverlay,
  envoyerMedia,
  retirerMedia,
  envoi,
  erreurMedia,
  classes,
}: {
  state: OverlayStateData;
  update: (patch: PatchOverlay) => void;
  /** L'adresse de l'overlay du match, préfixe de langue compris : les écrans en dérivent. */
  urlOverlay: string;
  envoyerMedia: (genre: GenreMedia, fichier: File) => Promise<void>;
  retirerMedia: (genre: GenreMedia) => Promise<void>;
  envoi: GenreMedia | null;
  erreurMedia: { genre: GenreMedia; texte: string } | null;
  classes: ClassesTableau;
}) {
  const t = useT();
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
          lien={`${urlOverlay}/casters`}
          suivi="copie_lien_casters"
          genre="plaqueCaster"
          gabarit="/stream/gabarit_caster.psd"
          aideDecor={t("Une plaque à vous ? Partez du gabarit (524 × 124) : elle se répète pour chaque caster.")}
          {...{ state, envoyerMedia, retirerMedia, envoi, erreurMedia, classes }}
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
      </div>
    </details>
  );
}

/** Un écran : son lien à copier, son décor (gabarit, envoi, retrait), puis ses réglages. */
function BlocEcran({
  titre,
  lien,
  suivi,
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
}: {
  titre: string;
  lien: string;
  suivi: string;
  genre: GenreMedia;
  gabarit: string;
  aideDecor: string;
  state: OverlayStateData;
  envoyerMedia: (genre: GenreMedia, fichier: File) => Promise<void>;
  retirerMedia: (genre: GenreMedia) => Promise<void>;
  envoi: GenreMedia | null;
  erreurMedia: { genre: GenreMedia; texte: string } | null;
  classes: ClassesTableau;
  children: ReactNode;
}) {
  const t = useT();
  const [copie, setCopie] = useState(false);
  const fichier = useRef<HTMLInputElement | null>(null);
  const envoye = state.event[CLE_URL_MEDIA[genre]];
  return (
    <section className="rounded-xl border border-hairline bg-surface p-4">
      <h3 className="font-semibold">{titre}</h3>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <code className="min-w-[240px] flex-1 truncate rounded-lg bg-surface-raised px-3 py-2 text-sm">{lien}</code>
        <button
          data-suivi={suivi}
          onClick={() => { void navigator.clipboard.writeText(lien); setCopie(true); setTimeout(() => setCopie(false), 1500); }}
          className={`${classes.vide} min-w-[7.5rem]`}
        >
          {copie ? <Check size={15} aria-hidden /> : <Copy size={15} aria-hidden />}
          {copie ? t("Copié") : t("Copier")}
        </button>
      </div>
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
