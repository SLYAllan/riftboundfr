"use client";
import { useEffect, useState } from "react";
import { useLangue, useT } from "@/components/i18n-provider";
import { useEchelle } from "@/hooks/use-echelle";
import { useEntreeObs } from "@/hooks/use-entree-obs";
import { useNomsZh } from "@/hooks/use-noms-zh";
import { useOverlayPoll } from "@/hooks/use-overlay-poll";
import type { CarteEcran, Decklist } from "@/lib/overlay-decklist";
import { CASES_DECKLIST, CASES_TERRAINS, casesGrille, COULEURS_ECRANS, EMBLEME_RIFTBOUND, PASTILLE_QUANTITE, type Case } from "@/lib/overlay-ecrans-decor";
import { FitText } from "../fit-text";
import styles from "../overlay.module.css";
import ecrans from "../ecrans.module.css";

const FOND = "/stream/decor_decklist.webp";
const { texte, or, orVif, encreSurOrVif, creux, anneau } = COULEURS_ECRANS;
// Avance moyenne d'une capitale Arpona Bold, pour `FitText` (voir casters.tsx).
const EM_PAR_CARACTERE = 0.72;
const TAILLE_TITRE = 64;
// Une requête ratée se retente : sans ça, une seule coupure laissait l'écran sans cartes
// jusqu'au deck suivant, pendant que le tableau de bord, lui, disait que tout allait bien.
const NOUVEL_ESSAI = 5_000;

type Reponse = Decklist & { pseudo: string };

function estDecklist(v: unknown): v is Reponse {
  const d = v as Reponse;
  return !!d && Array.isArray(d.cartes) && Array.isArray(d.terrains) && Array.isArray(d.runes) && Array.isArray(d.manquantes);
}

/**
 * Un champ de bataille de la colonne de gauche : la carte en paysage, telle qu'elle est
 * imprimée, sur presque toute la largeur. Son nom est sur la carte ; sans image, on l'écrit.
 */
function Terrain({ carte, place, i }: { carte: CarteEcran; place: Case; i: number }) {
  // Sous /zh, le nom chinois du figurier officiel, comme dans l'overlay du match.
  const nomZh = useNomsZh();
  const langue = useLangue();
  return (
    <div className={`absolute overflow-hidden rounded-[8px] ${ecrans.legendeEntree}`} style={{ ...place, ["--i" as string]: 2 + i, backgroundColor: creux }}>
      {carte.image ? (
        <img src={carte.image} alt="" className="h-full w-full object-cover" />
      ) : (
        <div className="flex h-full items-center justify-center p-3 text-center text-[20px] uppercase" style={{ color: texte }}>{nomZh(carte.nom)}</div>
      )}
      {/* L'éditeur chinois n'a pas d'image de champ de bataille utilisable : la carte reste en
          anglais, et son nom traduit se pose dessus. */}
      {carte.image && langue === "zh" && (
        <div className="absolute inset-x-0 bottom-0 flex h-[52px] items-end px-3 pb-2" style={{ color: texte, background: "linear-gradient(transparent, rgba(0,0,0,.85))" }}>
          <FitText chars={12} alignement="text-left" className="text-[22px] leading-none" fondu={false}>{nomZh(carte.nom)}</FitText>
        </div>
      )}
    </div>
  );
}

/**
 * Une carte de la grille : son image, ou son nom si la base ne la connaît pas, et sa
 * quantité dans un anneau de manche du match, sous la carte.
 */
function CarteGrille({ carte, place, i }: { carte: CarteEcran; place: Case; i: number }) {
  const e = place.width / 152;
  const diametre = PASTILLE_QUANTITE.diametre * e;
  return (
    <div className={`absolute ${ecrans.carteEntree}`} style={{ ...place, ["--i" as string]: i }}>
      <div className="absolute inset-0 overflow-hidden shadow-[0_8px_18px_rgba(0,0,0,0.5)]" style={{ borderRadius: 7 * e, backgroundColor: creux }}>
        {carte.image ? (
          <img src={carte.image} alt="" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center p-2 text-center text-white" style={{ fontSize: 15 * e }}>{carte.nom}</div>
        )}
      </div>
      <div
        className="absolute left-1/2 flex items-center justify-center rounded-full text-white tabular-nums"
        style={{ width: diametre, height: diametre, top: place.height - diametre / 2, transform: "translateX(-50%)", fontSize: 19 * e, backgroundColor: anneau, boxShadow: `0 0 0 ${2 * e}px ${or}` }}
      >
        {carte.quantite}
      </div>
    </div>
  );
}

/** La Légende ou le champion, en grand dans la colonne de gauche. */
function GrandeCarte({ carte, place, i }: { carte: CarteEcran | null; place: Case; i: number }) {
  if (!carte) return null;
  return (
    <div className={`absolute overflow-hidden rounded-[10px] ${ecrans.legendeEntree}`} style={{ ...place, ["--i" as string]: i, backgroundColor: creux }}>
      {carte.image ? <img src={carte.image} alt="" className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center p-3 text-center text-[18px] text-white">{carte.nom}</div>}
    </div>
  );
}

/**
 * La decklist d'un joueur en plein écran, mise en page comme le stream officiel et dessinée
 * comme l'overlay du match : la colonne de gauche porte le logo, la Légende, le champion et
 * les champs de bataille ; le pseudo est dans la plaque, le classement dans sa pastille ;
 * puis le deck et les runes avec leur quantité. L'entrée se rejoue à l'antenne et
 * à chaque nouveau deck.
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
    let minuteur: ReturnType<typeof setTimeout> | undefined;
    const lire = () => {
      fetch(`/api/overlay/${token}/decklist?joueur=${joueur + 1}${langue === "zh" ? "&langue=zh" : ""}`, { cache: "no-store", signal: controleur.signal })
        .then(async (r) => {
          const corps: unknown = await r.json().catch(() => null);
          // Sur une erreur, l'écran reste tel quel (un message n'a rien à faire à l'antenne)
          // et on retente ; le tableau de bord, lui, affiche l'erreur.
          if (r.ok && estDecklist(corps)) setResultat({ deck, donnees: corps });
          else minuteur = setTimeout(lire, NOUVEL_ESSAI);
        })
        .catch((e: unknown) => {
          if ((e as Error).name !== "AbortError") minuteur = setTimeout(lire, NOUVEL_ESSAI);
        });
    };
    lire();
    return () => {
      clearTimeout(minuteur);
      controleur.abort();
    };
  }, [token, joueur, deck, langue]);

  if (!state) return <div className={styles.root} />;
  const p = state.players[joueur];
  const donnees = resultat?.deck === deck && deck.trim() ? resultat.donnees : null;
  // Les champs de bataille vivent dans la colonne de gauche (`CASES_TERRAINS`), pas dans la grille.
  const grille = donnees ? [...donnees.cartes, ...donnees.runes] : [];
  const places = casesGrille(grille.length);
  const fond = state.event.fondDecklistUrl || FOND;
  const c = CASES_DECKLIST;
  const classement = p.classement?.trim() ?? "";
  // La pente de la pastille, comme celle du classement dans l'overlay du match.
  const pente = c.classement.width * 0.12;

  return (
    <div className={styles.root} key={`${entree}-${deck}`}>
      <img
        src={fond}
        onError={(e) => { if (!e.currentTarget.src.endsWith(FOND)) e.currentTarget.src = FOND; }}
        alt=""
        className={`absolute inset-0 h-full w-full ${ecrans.fondEntree}`}
      />
      <div className={`absolute flex items-center justify-center p-1 ${ecrans.fondEntree}`} style={c.logo}>
        <img src={EMBLEME_RIFTBOUND} alt="" className="max-h-full max-w-full object-contain" />
      </div>

      <div className={ecrans.titreDescend}>
        <div className="absolute flex items-center justify-center text-[22px] uppercase leading-none tracking-[3px]" style={{ ...c.etiquette, color: or }}>
          {t("Decklist")}
        </div>
        <div className="absolute flex items-center overflow-hidden" style={{ ...c.titre, color: texte }}>
          <FitText chars={Math.floor(c.titre.width / (TAILLE_TITRE * EM_PAR_CARACTERE))} className="text-[64px] uppercase leading-none tracking-[1px]" fondu={false}>
            {p.name}
          </FitText>
        </div>
        {classement && (
          <div className="absolute flex justify-center" style={c.classement}>
            <div className="flex h-full items-center overflow-hidden" style={{ backgroundColor: orVif, color: encreSurOrVif, minWidth: c.classement.width, paddingInline: pente, clipPath: `polygon(0 0, 100% 0, calc(100% - ${pente}px) 100%, ${pente}px 100%)` }}>
              <FitText chars={Math.floor((c.classement.width - 2 * pente) / (20 * EM_PAR_CARACTERE))} className="text-[20px] uppercase leading-none" fondu={false}>{classement}</FitText>
            </div>
          </div>
        )}
      </div>

      {donnees && (
        <>
          <GrandeCarte carte={donnees.legende} place={c.legende} i={0} />
          <GrandeCarte carte={donnees.champion} place={c.champion} i={1} />
          {donnees.terrains.slice(0, CASES_TERRAINS.length).map((terrain, i) => (
            <Terrain key={`${terrain.nom}-${i}`} carte={terrain} place={CASES_TERRAINS[i]} i={i} />
          ))}
          {grille.map((carte, i) => (
            <CarteGrille key={`${carte.nom}-${i}`} carte={carte} place={places[i]} i={i} />
          ))}
        </>
      )}
    </div>
  );
}
