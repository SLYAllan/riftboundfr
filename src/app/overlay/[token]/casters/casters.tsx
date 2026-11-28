"use client";
import { useState } from "react";
import { useEchelle } from "@/hooks/use-echelle";
import { useEntreeObs } from "@/hooks/use-entree-obs";
import { useOverlayPoll } from "@/hooks/use-overlay-poll";
import { castersAffiches } from "@/lib/overlay";
import { EMBLEME_CASTER, LOGO_EMBLEME, PLAQUE_CASTER, positionsPlaques, svgEmblemeCaster } from "@/lib/overlay-ecrans-decor";
import { FitText } from "../fit-text";
import styles from "../overlay.module.css";
import ecrans from "../ecrans.module.css";

const PLAQUE = "/stream/plaque_caster.webp";
const EMBLEME = `data:image/svg+xml;utf8,${encodeURIComponent(svgEmblemeCaster())}`;
// Avance moyenne d'une capitale Arpona Bold : 0,72 em. Sert à `FitText`, qui compte les
// caractères au lieu de mesurer (la mesure ment dans le navigateur d'OBS).
const TAILLE_NOM = 46;
const TAILLE_DETAIL = 22;
const EM_PAR_CARACTERE = 0.72;

/**
 * Les plaques des casters, en rangée en bas de l'image, comme sur le stream officiel.
 * « Masquer » joue la sortie à l'envers : les plaques restent montées le temps de partir.
 */
export function Casters({ token }: { token: string }) {
  useEchelle();
  const state = useOverlayPoll(token);
  const entree = useEntreeObs();
  const visible = state?.ecrans.casters.visible ?? false;
  // La sortie ne se joue qu'après un affichage : au chargement d'une source masquée,
  // les plaques auraient sinon clignoté le temps de partir.
  const [precedent, setPrecedent] = useState(visible);
  const [enSortie, setEnSortie] = useState(false);
  if (visible !== precedent) {
    setPrecedent(visible);
    setEnSortie(!visible);
  }
  if (!state || (!visible && !enSortie)) return <div className={styles.root} />;

  const liste = castersAffiches(state.ecrans.casters.liste);
  const logo = state.event.logoUrl || "";
  const fond = state.event.plaqueCasterUrl || PLAQUE;
  const places = positionsPlaques(liste.length, logo !== "");
  // La première plaque laisse au nom la place que l'emblème lui prend.
  const couvert = EMBLEME_CASTER.largeur - EMBLEME_CASTER.debord;
  return (
    <div className={styles.root} key={`${entree}-${visible}`}>
      {liste.map((c, i) => {
        const p = places[i];
        const gauche = i === 0 && logo ? couvert + 10 : PLAQUE_CASTER.marge;
        const largeurTexte = p.width - gauche - PLAQUE_CASTER.marge;
        return (
          <div
            key={i}
            className={`absolute ${visible ? ecrans.plaque : ecrans.plaqueSort}`}
            style={{ left: p.left, top: p.top, width: p.width, height: p.height, ["--i" as string]: i, ["--j" as string]: liste.length - 1 - i }}
          >
            <img
              src={fond}
              onError={(e) => { if (!e.currentTarget.src.endsWith(PLAQUE)) e.currentTarget.src = PLAQUE; }}
              alt=""
              className="absolute inset-0 h-full w-full"
            />
            <div className="absolute inset-y-0 flex flex-col justify-center text-[#092a4d]" style={{ left: gauche, width: largeurTexte }}>
              <FitText chars={Math.floor(largeurTexte / (TAILLE_NOM * EM_PAR_CARACTERE))} className="text-[46px] uppercase leading-none tracking-[0.5px]" fondu={false}>
                {c.nom}
              </FitText>
              {c.detail && (
                <FitText chars={Math.floor(largeurTexte / (TAILLE_DETAIL * EM_PAR_CARACTERE))} className="mt-2 text-[22px] uppercase leading-none tracking-[0.4px] opacity-80" fondu={false}>
                  {c.detail}
                </FitText>
              )}
            </div>
            {i === 0 && logo && (
              <div className="absolute" style={{ left: -EMBLEME_CASTER.debord, top: (p.height - EMBLEME_CASTER.hauteur) / 2, width: EMBLEME_CASTER.largeur, height: EMBLEME_CASTER.hauteur }}>
                <img src={EMBLEME} alt="" className="absolute inset-0 h-full w-full" />
                <img src={logo} alt="" className="absolute object-contain" style={LOGO_EMBLEME} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
