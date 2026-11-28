"use client";
import { useEffect, useRef, useState } from "react";
import { useLangue, useT } from "@/components/i18n-provider";
import { useEchelle } from "@/hooks/use-echelle";
import { useEntreeObs } from "@/hooks/use-entree-obs";
import { useOverlayPoll } from "@/hooks/use-overlay-poll";
import { nomEtTitre } from "@/lib/overlay";
import { CASES_METAGAME, colonnesMetagame, type Case } from "@/lib/overlay-ecrans-decor";
import type { ReponseMetagame } from "@/lib/overlay-metagame";
import { FitText } from "../fit-text";
import styles from "../overlay.module.css";
import ecrans from "../ecrans.module.css";

const FOND = "/stream/decor_metagame.webp";
const ENCRE = "#062c52";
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

/** Une Légende : son nom sur l'étiquette dorée, son portrait, sa part du champ, ses joueurs, sa conversion. */
function Colonne({ ligne, place, i, libelleConv }: { ligne: ReponseMetagame["lignes"][number]; place: Case; i: number; libelleConv: string }) {
  const [nom] = nomEtTitre(ligne.legende);
  const delai = 250 + i * 80;
  return (
    <div className={`absolute overflow-hidden rounded-[10px] border-2 border-[#e2c06a] bg-white/85 shadow-[0_10px_24px_rgba(6,44,82,0.18)] ${ecrans.colonneEntree}`} style={{ ...place, ["--i" as string]: i }}>
      <div className="absolute inset-x-[7px] top-[7px] flex h-[42px] items-center justify-center overflow-hidden rounded-[4px] bg-[#efc75e] px-2 text-[24px] uppercase leading-none" style={{ color: ENCRE }}>
        <FitText chars={Math.floor((place.width - 30) / (24 * EM_PAR_CARACTERE))} fondu={false}>{nom}</FitText>
      </div>
      <div className="absolute inset-x-[7px] top-[53px] h-[440px] overflow-hidden rounded-[4px] bg-[#1b2a3d]">
        {/* Agrandie pour que l'illustration seule remplisse le portrait : à la taille de la
            case, on voyait le bandeau du nom et le texte de la carte sous le personnage. */}
        {ligne.image && <img src={ligne.image} alt="" className="absolute left-1/2 top-[-26px] h-[760px] w-auto max-w-none -translate-x-1/2" />}
        {/* Le bas du portrait se fond dans la colonne, comme les traînées blanches de l'officiel. */}
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-white/95 to-transparent" />
      </div>
      <div className="absolute inset-x-0 top-[505px] text-center text-[56px] leading-none tabular-nums" style={{ color: ENCRE }}>
        <Nombre valeur={ligne.part * 100} suffixe="%" delai={delai} />
      </div>
      <div className="absolute left-1/2 top-[576px] flex h-[40px] min-w-[86px] -translate-x-1/2 items-center justify-center rounded-[6px] bg-[#b9a1d6] px-3 text-[24px] leading-none text-white tabular-nums">
        <Nombre valeur={ligne.joueurs} delai={delai} />
      </div>
      {ligne.conversion !== null && (
        <div className="absolute inset-x-[18px] top-[640px] flex h-[34px] items-stretch overflow-hidden rounded-[4px] text-[18px] uppercase leading-none">
          <span className="flex items-center bg-[#efc75e] px-2.5" style={{ color: ENCRE }}>{libelleConv}</span>
          <span className="flex flex-1 items-center justify-center bg-white tabular-nums" style={{ color: ENCRE }}>
            <Nombre valeur={ligne.conversion * 100} suffixe="%" delai={delai} />
          </span>
        </div>
      )}
    </div>
  );
}

/**
 * La répartition des Légendes du tournoi, comme le « Metagame » du stream officiel : les six
 * Légendes les plus jouées en colonnes, et le nombre de joueurs. Les chiffres viennent du
 * tournoi UVS collé dans le tableau de bord, ou de la saisie à la main.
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
  const places = colonnesMetagame(lignes.length);
  const fond = state.event.fondMetagameUrl || FOND;
  const titre = donnees?.titre ?? state.ecrans.metagame.titre;

  return (
    <div className={styles.root} key={entree}>
      <img
        src={fond}
        onError={(e) => { if (!e.currentTarget.src.endsWith(FOND)) e.currentTarget.src = FOND; }}
        alt=""
        className={`absolute inset-0 h-full w-full ${ecrans.fondEntree}`}
      />
      <div className={`absolute flex items-center ${ecrans.titreDescend}`} style={{ ...c.titre, color: ENCRE }}>
        <FitText chars={Math.floor(c.titre.width / (110 * EM_PAR_CARACTERE))} alignement="text-right" className="text-[110px] uppercase leading-none" fondu={false}>
          {titre}
        </FitText>
      </div>

      {lignes.map((ligne, i) => (
        <Colonne key={ligne.legende} ligne={ligne} place={places[i]} i={i} libelleConv={t("Conv.")} />
      ))}

      {donnees && (
        <div className={ecrans.colonneEntree} style={{ ["--i" as string]: lignes.length }}>
          <div className="absolute flex items-center justify-center rounded-[4px] bg-[#efc75e] text-[26px] uppercase leading-none" style={{ ...c.total, color: ENCRE }}>
            <Nombre valeur={donnees.total} delai={250 + lignes.length * 80} />
            &nbsp;{t("joueurs")}
          </div>
          {donnees.inconnues > 0 && (
            <div className="absolute flex items-center justify-center text-[18px] leading-none" style={{ ...c.inconnues, color: ENCRE }}>
              {donnees.inconnues} {t("Légendes inconnues")}
            </div>
          )}
        </div>
      )}
      {state.event.logoUrl && (
        <div className={`absolute flex items-center justify-center p-4 ${ecrans.fondEntree}`} style={c.logo}>
          <img src={state.event.logoUrl} alt="" className="max-h-full max-w-full object-contain" />
        </div>
      )}
    </div>
  );
}
