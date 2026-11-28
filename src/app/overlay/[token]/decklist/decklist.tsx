"use client";
import { useEffect, useState } from "react";
import { useLangue, useT } from "@/components/i18n-provider";
import { useEchelle } from "@/hooks/use-echelle";
import { useEntreeObs } from "@/hooks/use-entree-obs";
import { useOverlayPoll } from "@/hooks/use-overlay-poll";
import type { CarteEcran, Decklist } from "@/lib/overlay-decklist";
import { CASES_DECKLIST, casesGrille, COULEURS_ECRANS, PASTILLE_QUANTITE, type Case } from "@/lib/overlay-ecrans-decor";
import { FitText } from "../fit-text";
import styles from "../overlay.module.css";
import ecrans from "../ecrans.module.css";

const FOND = "/stream/decor_decklist.webp";
const { texte, or, encreSurOr, orVif, encreSurOrVif, creux } = COULEURS_ECRANS;
// Avance moyenne d'une capitale Arpona Bold, pour `FitText` (voir casters.tsx).
const EM_PAR_CARACTERE = 0.72;
const TAILLE_TITRE = 84;

type Reponse = Decklist & { pseudo: string };

function estDecklist(v: unknown): v is Reponse {
  const d = v as Reponse;
  return !!d && Array.isArray(d.cartes) && Array.isArray(d.terrains) && Array.isArray(d.runes) && Array.isArray(d.manquantes);
}

/**
 * Une carte de la grille : son image, ou son nom si la base ne la connaît pas, et sa
 * quantité dans une pastille sous la carte. Un champ de bataille est une carte couchée :
 * on le tourne d'un quart de tour, comme le stream officiel.
 */
function CarteGrille({ carte, place, couchee, i }: { carte: CarteEcran; place: Case; couchee: boolean; i: number }) {
  const e = place.width / 152;
  const diametre = PASTILLE_QUANTITE.diametre * e;
  return (
    <div className={`absolute ${ecrans.carteEntree}`} style={{ ...place, ["--i" as string]: i }}>
      <div className="absolute inset-0 overflow-hidden shadow-[0_6px_16px_rgba(0,0,0,0.45)]" style={{ borderRadius: 8 * e, backgroundColor: creux }}>
        {carte.image ? (
          couchee ? (
            <img src={carte.image} alt="" className="absolute left-1/2 top-1/2 max-w-none object-cover" style={{ width: place.height, height: place.width, transform: "translate(-50%, -50%) rotate(-90deg)" }} />
          ) : (
            <img src={carte.image} alt="" className="absolute inset-0 h-full w-full object-cover" />
          )
        ) : (
          <div className="flex h-full items-center justify-center p-2 text-center text-white" style={{ fontSize: 15 * e }}>{carte.nom}</div>
        )}
      </div>
      <div
        className="absolute left-1/2 flex items-center justify-center rounded-full text-white ring-2"
        style={{ width: diametre, height: diametre, top: place.height - diametre / 2, transform: "translateX(-50%)", fontSize: 19 * e, backgroundColor: "#0b121b", ["--tw-ring-color" as string]: or }}
      >
        {carte.quantite}
      </div>
    </div>
  );
}

/** La Légende ou le champion, en grand dans le panneau de gauche. */
function GrandeCarte({ carte, place, i }: { carte: CarteEcran | null; place: Case; i: number }) {
  if (!carte) return null;
  return (
    <div className={`absolute overflow-hidden rounded-[12px] shadow-[0_8px_20px_rgba(0,0,0,0.5)] ${ecrans.legendeEntree}`} style={{ ...place, ["--i" as string]: i, backgroundColor: creux }}>
      {carte.image ? <img src={carte.image} alt="" className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center p-3 text-center text-[18px] text-white">{carte.nom}</div>}
    </div>
  );
}

/**
 * La decklist d'un joueur en plein écran, comme le stream officiel : le pseudo en titre, la
 * Légende et le champion à gauche, puis le deck, les champs de bataille et les runes avec
 * leur quantité. L'entrée se rejoue à l'antenne et à chaque nouveau deck.
 */
export function EcranDecklist({ token, joueur }: { token: string; joueur: 0 | 1 }) {
  useEchelle();
  const t = useT();
  const langue = useLangue();
  const state = useOverlayPoll(token);
  const entree = useEntreeObs();
  const deck = state?.players[joueur].deck ?? "";
  // La réponse garde le deck qu'elle décrit : on ne montre jamais les cartes d'un autre.
  const [resultat, setResultat] = useState<{ deck: string; donnees: Reponse } | null>(null);

  useEffect(() => {
    if (!deck.trim()) return;
    const controleur = new AbortController();
    fetch(`/api/overlay/${token}/decklist?joueur=${joueur + 1}${langue === "zh" ? "&langue=zh" : ""}`, { cache: "no-store", signal: controleur.signal })
      .then(async (r) => {
        const corps: unknown = await r.json();
        // Sur une erreur, l'écran reste tel quel : un message d'erreur n'a rien à faire à
        // l'antenne. Le tableau de bord, lui, l'affiche.
        if (r.ok && estDecklist(corps)) setResultat({ deck, donnees: corps });
      })
      .catch(() => {
        /* requête coupée par un deck plus récent, ou réseau : le prochain changement retente */
      });
    return () => controleur.abort();
  }, [token, joueur, deck, langue]);

  if (!state) return <div className={styles.root} />;
  const p = state.players[joueur];
  const donnees = resultat?.deck === deck && deck.trim() ? resultat.donnees : null;
  const grille = donnees
    ? [...donnees.cartes.map((carte) => ({ carte, couchee: false })), ...donnees.terrains.map((carte) => ({ carte, couchee: true })), ...donnees.runes.map((carte) => ({ carte, couchee: false }))]
    : [];
  const places = casesGrille(grille.length);
  const fond = state.event.fondDecklistUrl || FOND;
  const c = CASES_DECKLIST;
  const classement = p.classement?.trim() ?? "";

  return (
    <div className={styles.root} key={`${entree}-${deck}`}>
      <img
        src={fond}
        onError={(e) => { if (!e.currentTarget.src.endsWith(FOND)) e.currentTarget.src = FOND; }}
        alt=""
        className={`absolute inset-0 h-full w-full ${ecrans.fondEntree}`}
      />
      {state.event.logoUrl && (
        <div className={`absolute flex items-center justify-center p-5 ${ecrans.fondEntree}`} style={c.logo}>
          <img src={state.event.logoUrl} alt="" className="max-h-full max-w-full object-contain" />
        </div>
      )}

      <div className={ecrans.titreEntree}>
        <div className="absolute flex items-center justify-center text-[22px] uppercase leading-none tracking-[1px]" style={{ ...c.etiquette, backgroundColor: or, color: encreSurOr }}>
          {t("Decklist")}
        </div>
        {classement && (
          // La valeur seule (« 2nd », « Top 8 », « 13-0-3 »), comme la pastille du match : avec
          // un libellé « Classement », la case de 178 px coupait la valeur, et élargie elle
          // passait sous le pseudo.
          <div className="absolute flex items-center justify-center overflow-hidden px-2.5 text-[19px] uppercase leading-none" style={{ ...c.classement, backgroundColor: orVif, color: encreSurOrVif }}>
            <FitText chars={Math.floor((c.classement.width - 20) / (19 * EM_PAR_CARACTERE))} fondu={false}>{classement}</FitText>
          </div>
        )}
        <div className="absolute flex items-center overflow-hidden" style={{ ...c.titre, color: texte }}>
          <FitText chars={Math.floor(c.titre.width / (TAILLE_TITRE * EM_PAR_CARACTERE))} alignement="text-left" className="text-[84px] uppercase leading-none" fondu={false}>
            {p.name}
          </FitText>
        </div>
      </div>

      {donnees && (
        <>
          <GrandeCarte carte={donnees.legende} place={c.legende} i={0} />
          <GrandeCarte carte={donnees.champion} place={c.champion} i={1} />
          {grille.map(({ carte, couchee }, i) => (
            <CarteGrille key={`${carte.nom}-${i}`} carte={carte} place={places[i]} couchee={couchee} i={i} />
          ))}
        </>
      )}
    </div>
  );
}
