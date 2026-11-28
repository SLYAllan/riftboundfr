"use client";
import { useEffect, useRef, useState } from "react";
import { useLangue, useT } from "@/components/i18n-provider";
import { useEchelle } from "@/hooks/use-echelle";
import { useEntreeObs } from "@/hooks/use-entree-obs";
import { useOverlayPoll } from "@/hooks/use-overlay-poll";
import { COULEURS_DECOR } from "@/lib/overlay-decor";
import { CASES_COLONNE, CASES_METAGAME, colonnesMetagame, COULEURS_ECRANS, DECOUPE_PORTRAIT_COLONNE, svgColonneMetagame, type Case } from "@/lib/overlay-ecrans-decor";
import { libellesLegendes, type ReponseMetagame } from "@/lib/overlay-metagame";
import { FitText } from "../fit-text";
import styles from "../overlay.module.css";
import ecrans from "../ecrans.module.css";

const FOND = "/stream/decor_metagame.webp";
const PILIER = `data:image/svg+xml;utf8,${encodeURIComponent(svgColonneMetagame())}`;
const { texte, texteDoux, or, orVif, encreSurOrVif, creux } = COULEURS_ECRANS;
const EM_PAR_CARACTERE = 0.72;
// L'écran relit les chiffres toutes les 30 s ; le serveur garde le tournoi une minute.
const RELECTURE = 30_000;

function estMetagame(v: unknown): v is ReponseMetagame {
  const d = v as ReponseMetagame;
  return !!d && Array.isArray(d.lignes) && typeof d.total === "number" && typeof d.titre === "string";
}

/**
 * Un nombre qui glisse vers sa valeur en 600 ms : depuis zéro à l'entrée, depuis l'ancienne
 * valeur quand les chiffres du tournoi changent en direct.
 */
function Nombre({ valeur, suffixe = "", delai = 0 }: { valeur: number; suffixe?: string; delai?: number }) {
  const [affiche, setAffiche] = useState(0);
  const depuis = useRef(0);
  useEffect(() => {
    const de = depuis.current;
    let image = 0;
    let debut: number | null = null;
    const pas = (t: number) => {
      debut ??= t;
      const k = Math.min(1, Math.max(0, (t - debut - delai) / 600));
      const v = de + (valeur - de) * (1 - (1 - k) ** 3);
      depuis.current = v;
      setAffiche(v);
      if (k < 1) image = requestAnimationFrame(pas);
    };
    image = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(image);
  }, [valeur, delai]);
  return (
    <>
      {Math.round(affiche)}
      {suffixe}
    </>
  );
}

/** Une case de colonne, en coordonnées de la colonne. */
const dans = (c: Case) => ({ left: c.left, top: c.top, width: c.width, height: c.height });

/**
 * Une Légende : son nom sur le bandeau, son portrait, sa part du champ, ses joueurs, sa
 * conversion. Le pilier et ses filets d'or sont une image posée dessous.
 */
function Colonne({ ligne, nom, place, i, libelles }: { ligne: ReponseMetagame["lignes"][number]; nom: string; place: Case; i: number; libelles: { joueurs: string; conversion: string } }) {
  const delai = 250 + i * 80;
  const c = CASES_COLONNE;
  return (
    <div className={`absolute ${ecrans.colonneEntree}`} style={{ ...place, ["--i" as string]: i }}>
      <img src={PILIER} alt="" className="absolute inset-0 h-full w-full" />
      <div className="absolute flex items-center" style={{ ...dans(c.nom), color: texte }}>
        <FitText chars={Math.floor(c.nom.width / (24 * EM_PAR_CARACTERE))} className="text-[24px] uppercase leading-none tracking-[0.5px]" fondu={false}>{nom}</FitText>
      </div>
      <div className="absolute overflow-hidden" style={{ ...dans(c.portrait), clipPath: DECOUPE_PORTRAIT_COLONNE, backgroundColor: creux }}>
        {/* L'icône de la Légende de l'overlay, cadrée sur le visage : l'illustration de la
            carte laissait le visage de côté (retour d'Allan, 28 novembre 2026). La carte ne
            sert qu'en secours, agrandie pour cacher son bandeau et son texte. */}
        {ligne.portrait ? (
          <img src={ligne.portrait} alt="" className="absolute inset-0 h-full w-full object-cover object-[50%_30%]" />
        ) : (
          ligne.image && <img src={ligne.image} alt="" className="absolute left-1/2 top-[-26px] h-[800px] w-auto max-w-none -translate-x-1/2" />
        )}
        <div className="absolute inset-x-0 bottom-0 h-32" style={{ background: `linear-gradient(to top, ${COULEURS_DECOR.socle}, transparent)` }} />
      </div>
      <div className="absolute flex items-center justify-center text-[64px] leading-none tabular-nums" style={{ ...dans(c.part), color: texte }}>
        <Nombre valeur={ligne.part * 100} suffixe="%" delai={delai} />
      </div>
      <div className="absolute flex items-center justify-center gap-2 text-[22px] uppercase leading-none tabular-nums" style={{ ...dans(c.joueurs), color: texteDoux }}>
        <Nombre valeur={ligne.joueurs} delai={delai} /> {libelles.joueurs}
      </div>
      {ligne.conversion !== null && (
        <div className="absolute flex flex-col items-center justify-center gap-1.5 leading-none" style={dans(c.conversion)}>
          <span className="text-[15px] uppercase tracking-[2px]" style={{ color: texteDoux }}>{libelles.conversion}</span>
          <span className="text-[36px] tabular-nums" style={{ color: or }}>
            <Nombre valeur={ligne.conversion * 100} suffixe="%" delai={delai} />
          </span>
        </div>
      )}
    </div>
  );
}

/**
 * La répartition des Légendes du tournoi, mise en page comme le « Metagame » du stream
 * officiel et dessinée comme l'overlay du match : six piliers bordés d'or sous le titre, et
 * la colonne du match à droite avec le logo, le total et le tournoi. Les chiffres viennent
 * du tournoi UVS collé dans le tableau de bord, ou de la saisie à la main.
 */
export function EcranMetagame({ token }: { token: string }) {
  useEchelle();
  const t = useT();
  const langue = useLangue();
  const state = useOverlayPoll(token);
  const entree = useEntreeObs();
  const [donnees, setDonnees] = useState<ReponseMetagame | null>(null);
  // Les réglages changés au tableau de bord (lien, saisie, titre) relancent la lecture tout de suite.
  const reglages = JSON.stringify(state?.ecrans.metagame ?? null);

  useEffect(() => {
    if (reglages === "null") return;
    let enCours = false;
    const controleur = new AbortController();
    const lire = async () => {
      if (enCours) return;
      enCours = true;
      try {
        const r = await fetch(`/api/overlay/${token}/metagame${langue === "zh" ? "?langue=zh" : ""}`, { cache: "no-store", signal: controleur.signal });
        const corps: unknown = await r.json();
        // Sur une erreur, l'écran garde ses derniers chiffres : le tableau de bord, lui, la montre.
        if (r.ok && estMetagame(corps)) setDonnees(corps);
      } catch {
        /* réseau ou requête coupée : la lecture suivante retente */
      } finally {
        enCours = false;
      }
    };
    void lire();
    const minuteur = setInterval(() => void lire(), RELECTURE);
    return () => {
      clearInterval(minuteur);
      controleur.abort();
    };
  }, [token, langue, reglages]);

  if (!state) return <div className={styles.root} />;
  const c = CASES_METAGAME;
  const lignes = donnees?.lignes.slice(0, 6) ?? [];
  const noms = libellesLegendes(lignes.map((l) => l.legende));
  const places = colonnesMetagame(lignes.length);
  const fond = state.event.fondMetagameUrl || FOND;
  const titre = donnees?.titre ?? state.ecrans.metagame.titre;
  const libelles = { joueurs: t("joueurs"), conversion: t("Conversion") };
  const pente = c.total.width * 0.1;

  return (
    <div className={styles.root} key={entree}>
      <img
        src={fond}
        onError={(e) => { if (!e.currentTarget.src.endsWith(FOND)) e.currentTarget.src = FOND; }}
        alt=""
        className={`absolute inset-0 h-full w-full ${ecrans.fondEntree}`}
      />
      <div className={`absolute flex items-center ${ecrans.titreDescend}`} style={{ ...c.titre, color: texte }}>
        <FitText chars={Math.floor(c.titre.width / (88 * EM_PAR_CARACTERE))} className="text-[88px] uppercase leading-none tracking-[1px]" fondu={false}>
          {titre}
        </FitText>
      </div>

      {lignes.map((ligne, i) => (
        <Colonne key={ligne.legende} ligne={ligne} nom={noms[i]} place={places[i]} i={i} libelles={libelles} />
      ))}

      {state.event.logoUrl && (
        <div className={`absolute flex items-center justify-center p-3 ${ecrans.fondEntree}`} style={c.logo}>
          <img src={state.event.logoUrl} alt="" className="max-h-full max-w-full object-contain" />
        </div>
      )}
      {donnees && (
        <div className={ecrans.colonneEntree} style={{ ["--i" as string]: lignes.length }}>
          <div className="absolute flex justify-center" style={c.total}>
            <div className="flex h-full items-center justify-center gap-2 overflow-hidden text-[24px] uppercase leading-none" style={{ backgroundColor: orVif, color: encreSurOrVif, minWidth: c.total.width, paddingInline: pente, clipPath: `polygon(0 0, 100% 0, calc(100% - ${pente}px) 100%, ${pente}px 100%)` }}>
              <Nombre valeur={donnees.total} delai={250 + lignes.length * 80} /> {libelles.joueurs}
            </div>
          </div>
          {donnees.inconnues > 0 && (
            <div className="absolute flex items-center justify-center text-[18px] uppercase leading-none tracking-[0.5px]" style={{ ...c.inconnues, color: texteDoux }}>
              {donnees.inconnues} {donnees.inconnues === 1 ? t("Légende inconnue") : t("Légendes inconnues")}
            </div>
          )}
        </div>
      )}
      {state.event.title && (
        <div className={`absolute flex items-center ${ecrans.fondEntree}`} style={{ ...c.tournoi, color: texte }}>
          <FitText chars={13} lines={2} className="text-2xl font-normal uppercase leading-[1.05] tracking-wide" fondu={false}>
            {state.event.title}
          </FitText>
        </div>
      )}
    </div>
  );
}
