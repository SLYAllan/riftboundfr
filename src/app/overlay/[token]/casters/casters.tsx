"use client";
import { useState } from "react";
import { useEchelle } from "@/hooks/use-echelle";
import { useEntreeObs } from "@/hooks/use-entree-obs";
import { useOverlayPoll } from "@/hooks/use-overlay-poll";
import { castersAffiches } from "@/lib/overlay";
import { COULEURS_DECOR } from "@/lib/overlay-decor";
import { CASES_LOWER_THIRD, COULEURS_ECRANS, decoupePortraitLowerThird, LOWER_THIRD, positionsLowerThirds, SEPARATEUR_LOWER_THIRD, type Case } from "@/lib/overlay-ecrans-decor";
import { FitText } from "../fit-text";
import styles from "../overlay.module.css";
import ecrans from "../ecrans.module.css";

const FOND = "/stream/plaque_caster.webp";
// Sans logo de tournoi, l'hexagone porte l'emblème de Riftbound plutôt que de rester vide.
const EMBLEME = "/stream/RB_riftbound_icon.svg";
const DECOUPE = decoupePortraitLowerThird();
// Avance moyenne d'une capitale Arpona Bold : 0,72 em. Sert à `FitText`, qui compte les
// caractères au lieu de mesurer (la mesure ment dans le navigateur d'OBS).
const TAILLE_NOM = 38;
const TAILLE_DETAIL = 21;
const EM_PAR_CARACTERE = 0.72;

/** Une case du panneau, ramenée à l'origine du bloc dessiné. */
const dansLeBloc = (c: Case) => ({ left: c.left - LOWER_THIRD.x, top: c.top - LOWER_THIRD.y, width: c.width, height: c.height });

/**
 * Le lower third des casters : le panneau Légende de l'overlay du match, avec le logo du
 * tournoi dans l'hexagone, le nom et une seconde ligne. Un caster seul est en bas à gauche ;
 * plusieurs se partagent la largeur, un sous chacun. « Masquer » replie les bandeaux.
 */
export function Casters({ token }: { token: string }) {
  useEchelle();
  const state = useOverlayPoll(token);
  const entree = useEntreeObs();
  const visible = state?.ecrans.casters.visible ?? false;
  // La sortie ne se joue qu'après un affichage, et une seule fois : sans la remise à faux en
  // fin d'animation, chaque passage de la scène à l'antenne remontait les bandeaux masqués
  // et les faisait réapparaître le temps de repartir.
  const [precedent, setPrecedent] = useState(visible);
  const [enSortie, setEnSortie] = useState(false);
  if (visible !== precedent) {
    setPrecedent(visible);
    setEnSortie(!visible);
  }
  if (!state || (!visible && !enSortie)) return <div className={styles.root} />;

  const liste = castersAffiches(state.ecrans.casters.liste);
  const logo = state.event.logoUrl || "";
  const fond = state.event.plaqueCasterUrl || FOND;
  const places = positionsLowerThirds(liste.length);
  const c = CASES_LOWER_THIRD;
  return (
    <div className={styles.root} key={`${entree}-${visible}`}>
      {liste.map((caster, i) => {
        const p = places[i];
        const avecDetail = caster.detail.trim() !== "";
        const nom = dansLeBloc(avecDetail ? c.nom : c.nomSeul);
        const dernier = visible ? false : i === 0;
        return (
          <div
            key={i}
            className="absolute"
            style={{ left: p.left, top: p.top, width: LOWER_THIRD.largeur, height: LOWER_THIRD.hauteur, transform: `scale(${p.echelle})`, transformOrigin: "0 0" }}
          >
            <div
              className={`absolute inset-0 ${visible ? ecrans.ltOuvre : ecrans.ltFerme}`}
              style={{ ["--i" as string]: i, ["--j" as string]: liste.length - 1 - i }}
              onAnimationEnd={dernier ? () => setEnSortie(false) : undefined}
            >
              <img
                src={fond}
                onError={(e) => { if (!e.currentTarget.src.endsWith(FOND)) e.currentTarget.src = FOND; }}
                alt=""
                className="absolute inset-0 h-full w-full"
              />
              <div className="absolute flex items-center justify-center" style={{ ...dansLeBloc(c.portrait), clipPath: DECOUPE, backgroundColor: COULEURS_DECOR.socle }}>
                <img src={logo || EMBLEME} alt="" className={`object-contain ${logo ? "h-[74%] w-[74%]" : "h-[52%] w-[52%] opacity-90"}`} />
              </div>
              <div className={`absolute flex flex-col ${ecrans.ltTexte}`} style={{ ...nom, justifyContent: "center", ["--i" as string]: i }}>
                <FitText chars={Math.floor(nom.width / (TAILLE_NOM * EM_PAR_CARACTERE))} alignement="text-left" className="text-[38px] uppercase leading-none tracking-[0.5px]" fondu={false}>
                  {caster.nom}
                </FitText>
              </div>
              {avecDetail && (
                <>
                  <div className="absolute h-px" style={{ left: SEPARATEUR_LOWER_THIRD.left - LOWER_THIRD.x, top: SEPARATEUR_LOWER_THIRD.top - LOWER_THIRD.y, width: SEPARATEUR_LOWER_THIRD.width, backgroundColor: COULEURS_DECOR.separateur }} />
                  <div className={`absolute flex items-center ${ecrans.ltTexte}`} style={{ ...dansLeBloc(c.detail), color: COULEURS_ECRANS.texteDoux, ["--i" as string]: i }}>
                    <FitText chars={Math.floor(c.detail.width / (TAILLE_DETAIL * EM_PAR_CARACTERE))} alignement="text-left" className="text-[21px] uppercase leading-none tracking-[0.6px]" fondu={false}>
                      {caster.detail}
                    </FitText>
                  </div>
                </>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
