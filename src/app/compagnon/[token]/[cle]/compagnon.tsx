"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Minus, Plus, RotateCcw } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { useNomsZh } from "@/hooks/use-noms-zh";
import { getBannerUrl, getLegendIconUrl } from "@/lib/banners";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import {
  bornerEtape, fusionnerPatchs, memoriserManche, patchPourNouveauMatch,
  patchPourRestaurerManche, resultatFinDeManche,
  type MemoireManche, type PatchCompagnon,
} from "@/lib/overlay-compagnon-client";
import { creerFileEnvoi, type EtatEnvoi } from "@/lib/overlay-envoi";
import { useListesOverlay } from "@/hooks/use-listes-overlay";
import { adopterChampsPartages, applyStateUpdate, clampPoints, CLASSEMENT_MAX, type OverlayStateData } from "@/lib/overlay";
import styles from "./compagnon.module.css";

const champCls = "w-full min-h-12 border border-hairline bg-canvas px-3 py-2.5 text-base text-ink placeholder:text-ink-muted focus:border-arcane focus:outline-none disabled:opacity-50";
const boutonSecondaire = "inline-flex min-h-12 items-center justify-center gap-2 border border-hairline px-4 py-2 text-sm font-semibold text-ink-secondary transition-colors hover:border-arcane hover:text-ink active:scale-[0.96]";
// Le joueur 1 en aqua, le joueur 2 en corail : le même repère sur les trois étapes,
// pour qu'un arbitre qui tend le téléphone voie d'un coup quel bloc est à qui.
const bordJoueur = ["border-l-[3px] border-arcane", "border-l-[3px] border-corail"] as const;
const segment = (actif: boolean) => `min-h-12 text-base transition-colors ${actif ? "bg-arcane font-bold text-canvas" : "text-ink-secondary hover:text-ink"}`;

function MessageErreurListe({ message, relancer, libelle }: { message?: string; relancer: () => void; libelle: string }) {
  if (!message) return null;
  return <div className="mt-2 flex items-center justify-between gap-3 bg-error/10 p-2 text-xs text-error-light" role="alert">
    <span>{message}</span><button type="button" onClick={relancer} className="min-h-11 shrink-0 font-semibold underline">{libelle}</button>
  </div>;
}

export function Compagnon({ token, cle, initial }: { token: string; cle: string; initial: OverlayStateData }) {
  const t = useT();
  // Nom chinois à l'affichage, nom d'origine en valeur : c'est lui qui part dans
  // l'état et qui retrouve la carte en base.
  const nomsZh = useNomsZh();
  const [state, setState] = useState(initial);
  const [etape, setEtape] = useState<0 | 1 | 2>(0);
  const [enMatch, setEnMatch] = useState(false);
  const [demandeGagnant, setDemandeGagnant] = useState(false);
  const [demandeTerrain, setDemandeTerrain] = useState(false);
  const [demandeNouveauMatch, setDemandeNouveauMatch] = useState(false);
  const [nouveauMatchEnPreparation, setNouveauMatchEnPreparation] = useState(false);
  const [derniereManche, setDerniereManche] = useState<MemoireManche | null>(null);
  const [etatEnvoi, setEtatEnvoi] = useState<EtatEnvoi>("a-jour");
  const [erreurEnvoi, setErreurEnvoi] = useState(false);
  const [file] = useState(() => creerFileEnvoi<PatchCompagnon>(
    async (patch) => {
      const reponse = await fetch(`/api/overlay/${token}/compagnon`, {
        method: "POST", headers: { "Content-Type": "application/json", "x-cle-compagnon": cle },
        body: JSON.stringify(patch), keepalive: true,
      });
      if (!reponse.ok) { setErreurEnvoi(true); throw new Error("sauvegarde"); }
      setErreurEnvoi(false);
    },
    // Des patchs, donc on fusionne : sans ça un champ changé entre deux envois
    // disparaîtrait au lieu de partir avec le suivant.
    { combiner: fusionnerPatchs, surEtat: setEtatEnvoi },
  ));

  // Recopiée dans une ref pour la relecture : la lire depuis l'état ferait
  // remonter l'effet — donc repartir le minuteur — à chaque bascule. L'écrire
  // dans un effet et non au rendu, où React interdit de toucher une ref.
  const preparationRef = useRef(false);
  useEffect(() => {
    preparationRef.current = nouveauMatchEnPreparation && !enMatch;
  }, [nouveauMatchEnPreparation, enMatch]);

  const legende0 = state.players[0].legendName;
  const legende1 = state.players[1].legendName;
  const {
    legendes, terrains, champions, erreurs: erreursListes,
    chargerLegendes, chargerTerrains, rechargerChampions,
  } = useListesOverlay([legende0, legende1], t("Impossible de charger cette liste."));

  useEffect(() => {
    const auDepart = () => {
      const patch = file.prendreEnAttente();
      if (!patch) return;
      void fetch(`/api/overlay/${token}/compagnon`, {
        method: "POST", headers: { "Content-Type": "application/json", "x-cle-compagnon": cle },
        body: JSON.stringify(patch), keepalive: true,
      });
    };
    window.addEventListener("pagehide", auDepart);
    return () => window.removeEventListener("pagehide", auDepart);
  }, [cle, file, token]);

  // Relecture de l'état, toutes les 3 s.
  //
  // Le téléphone ne relisait rien après l'ouverture de la page : une Légende, un
  // pseudo ou un format changés depuis le tableau de bord n'y arrivaient jamais,
  // et le joueur validait des manches sur des réglages périmés.
  //
  // Deux refus d'adopter, tous les deux nécessaires :
  //   - pendant qu'un match SE PRÉPARE, rien ne bouge. Ce qui est saisi reste sur
  //     le téléphone jusqu'à « Lancer la partie », et l'état de l'habillage porte
  //     encore le match précédent : adopter effacerait la préparation ;
  //   - tant que la file a du retard à pousser, on ne reprend rien, sinon un point
  //     tapé revient en arrière sous le doigt le temps d'un aller-retour.
  useEffect(() => {
    let arrete = false;
    let enVol = false;
    async function relire() {
      if (enVol || file.occupee() || preparationRef.current) return;
      enVol = true;
      try {
        const r = await fetch(`/api/overlay/${token}`, { cache: "no-store" });
        if (!r.ok) return;
        const distant = (await r.json()) as OverlayStateData;
        if (!distant || typeof distant !== "object" || !Array.isArray(distant.players)) return;
        // Revérifié APRÈS l'attente : le joueur a pu marquer entre-temps.
        if (arrete || file.occupee() || preparationRef.current) return;
        setState((courant) => adopterChampsPartages(courant, applyStateUpdate(distant, {})));
      } catch {
        /* réseau : on retentera au prochain tour */
      } finally {
        enVol = false;
      }
    }
    const minuteur = setInterval(() => void relire(), 3000);
    return () => {
      arrete = true;
      clearInterval(minuteur);
    };
  }, [file, token]);

  function envoyer(patch: PatchCompagnon) {
    setState((courant) => applyStateUpdate(courant, patch));
    file.ajouter(patch);
  }
  function modifierReglage(patch: PatchCompagnon) {
    if (nouveauMatchEnPreparation && !enMatch) setState((courant) => applyStateUpdate(courant, patch));
    else envoyer(patch);
  }
  function setJoueur(i: 0 | 1, patch: Partial<OverlayStateData["players"][0]>) {
    modifierReglage({ players: i === 0 ? [patch, {}] : [{}, patch] } as PatchCompagnon);
  }

  function point(i: 0 | 1, delta: number) {
    const cote = i === 0 ? "a" : "b";
    // Compté depuis l'état le plus frais, pas depuis celui du rendu : deux tapes
    // dans la même image auraient compté un seul point.
    setState((courant) => {
      const valeur = clampPoints(courant.points[cote] + delta, courant.maxPoints);
      const patch = { points: { [cote]: valeur } } as PatchCompagnon;
      file.ajouter(patch);
      return applyStateUpdate(courant, patch);
    });
  }
  function finDeManche(gagnant: 0 | 1) {
    setDerniereManche(memoriserManche(state));
    const resultat = resultatFinDeManche(state, gagnant);
    envoyer(resultat.patch);
    setDemandeGagnant(false);
    // Le champ de bataille change d'une manche à l'autre, et personne ne pense à
    // revenir aux réglages pour le dire. On le demande quand il sert : entre deux
    // manches, jamais quand le match est joué.
    if (resultat.matchTermine) setDemandeNouveauMatch(true);
    else setDemandeTerrain(true);
  }
  function annulerDerniereManche() {
    if (!derniereManche) return;
    envoyer(patchPourRestaurerManche(derniereManche));
    setDerniereManche(null);
  }
  function remettreLesScoresAZero() {
    envoyer({ points: { a: 0, b: 0 }, players: [{ gamesWon: 0 }, { gamesWon: 0 }] } as PatchCompagnon);
    setDerniereManche(null);
  }
  function lancerLaPartie() {
    // TOUJOURS repartir de zéro, même quand rien n'a bougé dans les réglages. Deux
    // joueurs qui rejouent l'un contre l'autre ne retouchent ni les pseudos ni les
    // Légendes : le match précédent dormait alors dans l'état de l'habillage, et le
    // stream repartait avec ses points et ses manches.
    if (nouveauMatchEnPreparation) {
      envoyer(patchPourNouveauMatch(state));
      setDerniereManche(null);
      setNouveauMatchEnPreparation(false);
    } else remettreLesScoresAZero();
    setEnMatch(true);
  }
  function preparerMatchSuivant() {
    setNouveauMatchEnPreparation(true);
    setDemandeNouveauMatch(false);
    setEtape(0);
    setEnMatch(false);
  }

  const retourEnvoi = <div className="flex shrink-0 items-center gap-2 pt-1">
    <p role="status" aria-live="polite" className="flex shrink-0 items-center gap-1.5 text-xs font-semibold text-ink-secondary">
      <span aria-hidden className={`size-2 rounded-full ${etatEnvoi === "envoi" ? "bg-gold" : etatEnvoi === "hors-ligne" ? "bg-error" : "bg-arcane"}`} />
      {etatEnvoi === "envoi" ? t("Envoi…") : etatEnvoi === "hors-ligne" ? t("Hors ligne") : t("À jour")}
    </p>
    {etatEnvoi === "hors-ligne" && <button type="button" onClick={() => file.renvoyer()} className="min-h-11 text-xs font-semibold text-error-light underline">{t("Réessayer")}</button>}
  </div>;

  if (!enMatch) return <div className={`${styles.page} bg-canvas px-4 py-6`}>
    <div className="mx-auto max-w-lg space-y-6">
      <header className="flex items-start justify-between gap-4">
        <div className="min-w-0"><h1 className="text-[26px] font-black leading-tight">{t("Compagnon de match")}</h1>
          <p className="mt-1 text-sm text-ink-secondary">{t("Vos changements s’affichent sur le stream dès qu’ils sont enregistrés.")}</p></div>
        {retourEnvoi}
      </header>
      {erreurEnvoi && <p role="alert" className="bg-error/10 px-3 py-2 text-sm text-error-light">{t("Modification non envoyée. Vérifiez votre connexion, puis réessayez.")}</p>}
      <ol className="grid grid-cols-3 gap-1" aria-label={t("Création de la partie")}>
        {[t("Partie"), t("Decks"), t("Vérification")].map((libelle, i) => <li key={libelle} aria-current={i === etape ? "step" : undefined} className={`px-2 py-2.5 text-center text-[13px] ${i === etape ? "bg-arcane font-bold text-canvas" : i < etape ? "bg-surface text-ink" : "bg-surface text-ink-muted"}`}>{i + 1}. {libelle}</li>)}
      </ol>

      {etape === 0 && <section aria-labelledby="etape-partie" className="space-y-5">
        <h2 id="etape-partie" className="text-xl font-bold">{t("Créer la partie")}</h2>
        {/* Trois valeurs chacun : des boutons, un geste au lieu de deux avec un menu. */}
        <div className="space-y-4">
          <div role="group" aria-labelledby="lib-format"><span id="lib-format" className="mb-1.5 block text-sm text-ink-secondary">{t("Format")}</span>
            <div className="grid grid-cols-3 divide-x divide-hairline border border-hairline">{(["BO1", "BO3", "BO5"] as const).map((f) => <button key={f} type="button" aria-pressed={state.format === f} onClick={() => modifierReglage({ format: f })} className={segment(state.format === f)}>{f}</button>)}</div></div>
          <div role="group" aria-labelledby="lib-points"><span id="lib-points" className="mb-1.5 block text-sm text-ink-secondary">{t("Points pour gagner")}</span>
            <div className="grid grid-cols-3 divide-x divide-hairline border border-hairline">{[8, 9, 10].map((n) => <button key={n} type="button" aria-pressed={state.maxPoints === n} onClick={() => modifierReglage({ maxPoints: n })} className={`${segment(state.maxPoints === n)} tabular-nums`}>{n}</button>)}</div></div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">{([0, 1] as const).map((i) => <div key={i} className={`${bordJoueur[i]} bg-surface p-4`}>
          <span className="mb-2 block text-sm font-bold">{t("Joueur")} {i + 1}</span>
          <label className="block"><span className="mb-1 block text-xs text-ink-muted">{t("Pseudo du joueur")}</span>
            <input name={`joueur-${i + 1}`} autoComplete="off" value={state.players[i].name} onChange={(e) => setJoueur(i, { name: e.target.value })} placeholder={`${t("Joueur")} ${i + 1}`} className={champCls} />
          </label>
          {/* Le classement suit le joueur : sans ce champ, celui du match d'avant restait à l'écran sous le pseudo du nouveau. */}
          <label className="mt-3 block"><span className="mb-1 block text-xs text-ink-muted">{t("Classement ou score")}</span>
            <input name={`classement-${i + 1}`} autoComplete="off" maxLength={CLASSEMENT_MAX} value={state.players[i].classement ?? ""} onChange={(e) => setJoueur(i, { classement: e.target.value })} className={champCls} />
          </label>
        </div>)}</div>
      </section>}

      {etape === 1 && <section aria-labelledby="etape-decks" className="space-y-4">
        <h2 id="etape-decks" className="text-xl font-bold">{t("Choisir les decks")}</h2>
        <MessageErreurListe message={erreursListes.legendes} relancer={chargerLegendes} libelle={t("Réessayer")} /><MessageErreurListe message={erreursListes.terrains} relancer={chargerTerrains} libelle={t("Réessayer")} />
        {([0, 1] as const).map((i) => { const joueur = state.players[i]; return <div key={i} className={`${bordJoueur[i]} space-y-3 bg-surface p-4`}>
          <h3 className="truncate text-base font-bold text-corail">{joueur.name || `${t("Joueur")} ${i + 1}`}</h3>
          <label className="block"><span className="mb-1 block text-xs text-ink-muted">{t("Légende")}</span><select name={`legende-${i + 1}`} autoComplete="off" value={joueur.legendId ?? ""} onChange={(e) => { const l = legendes.find((x) => x.id === e.target.value); setJoueur(i, { legendId: l?.id ?? null, legendName: l?.name ?? "", championName: "" }); }} className={champCls}><option value="">{t("Aucune")}</option>{legendes.map((l) => <option key={l.id} value={l.id}>{nomsZh(l.name)}</option>)}</select></label>
          <label className="block"><span className="mb-1 block text-xs text-ink-muted">{t("Champion élu")}</span><select name={`champion-${i + 1}`} autoComplete="off" aria-describedby={!joueur.legendName ? `aide-champion-${i}` : undefined} value={joueur.championName} onChange={(e) => setJoueur(i, { championName: e.target.value })} disabled={!joueur.legendName} className={champCls}><option value="">{t("Aucun")}</option>{champions[i].map((c) => <option key={c} value={c}>{nomsZh(c)}</option>)}</select>{!joueur.legendName && <span id={`aide-champion-${i}`} className="mt-1 block text-xs text-ink-muted">{t("Choisissez d’abord une Légende")}</span>}</label>
          <label className="block"><span className="mb-1 block text-xs text-ink-muted">{t("Champ de bataille")}</span><select name={`terrain-${i + 1}`} autoComplete="off" value={joueur.battlefields[0] ?? ""} onChange={(e) => setJoueur(i, { battlefields: e.target.value ? [e.target.value] : [] })} className={champCls}><option value="">{t("Aucun")}</option>{terrains.map((b) => <option key={b} value={b}>{nomsZh(b)}</option>)}</select></label>
        </div>; })}
        <MessageErreurListe message={erreursListes.champions} relancer={rechargerChampions} libelle={t("Réessayer")} />
      </section>}

      {etape === 2 && <section aria-labelledby="etape-verification" className="space-y-4">
        <h2 id="etape-verification" className="text-xl font-bold">{t("Vérifier la partie")}</h2>
        <div className="grid gap-3 sm:grid-cols-2">{([0, 1] as const).map((i) => { const joueur = state.players[i]; const icone = getLegendIconUrl(joueur.legendName); return <article key={i} className={`${bordJoueur[i]} flex items-center gap-3 bg-surface p-4`}>
          {icone && <Image src={icone} alt="" width={48} height={48} className="h-12 w-12 shrink-0" />}
          <div className="min-w-0"><h3 className="truncate text-lg font-bold text-corail">{joueur.name || `${t("Joueur")} ${i + 1}`}</h3><p className="truncate text-sm text-ink-secondary">{joueur.legendName || t("Aucune Légende")}</p>{joueur.championName && <p className="truncate text-xs text-ink-muted">{joueur.championName}</p>}{joueur.battlefields[0] && <p className="truncate text-xs text-ink-muted">{joueur.battlefields[0]}</p>}</div>
        </article>; })}</div><p className="text-center text-sm text-ink-secondary">{state.format} · {state.maxPoints} {t("pts")}</p>
      </section>}

      <nav className="flex items-center justify-between gap-3" aria-label={t("Étapes de création")}>
        {etape > 0 && <button type="button" onClick={() => setEtape(bornerEtape(etape - 1))} className={boutonSecondaire}><ChevronLeft size={18} aria-hidden />{t("Retour")}</button>}
        {etape < 2 ? <button type="button" onClick={() => setEtape(bornerEtape(etape + 1))} className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 bg-arcane px-5 py-2 text-base font-bold text-canvas active:scale-[0.96]">{t("Continuer")}<ChevronRight size={18} aria-hidden /></button> : <button type="button" onClick={lancerLaPartie} className="min-h-12 flex-1 bg-arcane px-6 py-3 text-base font-bold text-canvas active:scale-[0.96]">{t("Lancer la partie")}</button>}
      </nav>
    </div>
  </div>;

  function panneauJoueur(i: 0 | 1, inverse = false) {
    const joueur = state.players[i]; const points = i === 0 ? state.points.a : state.points.b;
    // Le logo carré de la Légende, celui des grilles de tournoi. La carte entière
    // servait de fond : on lisait son texte de règles derrière le score.
    const icone = getLegendIconUrl(joueur.legendName);
    // La bannière en fond, la même que l'habillage : le panneau est bien plus large
    // que haut, une image carrée y perdrait le dessin des deux côtés. Le voile n'est
    // pas décoratif : le score est un chiffre blanc de 72 px, il doit rester lisible
    // sur n'importe quelle illustration.
    const fond = getBannerUrl(joueur.legendName) ?? icone;
    return <section className={`${styles.joueur} ${inverse ? styles.joueurInverse : ""}`} aria-label={`${t("Joueur")} ${i + 1}`}>
      {fond && <>
        <Image src={fond} alt="" fill sizes="100vw" className="absolute inset-0 -z-10 object-cover object-[50%_35%]" />
        <div className="absolute inset-0 -z-10 bg-canvas/70" />
      </>}
      <div className="relative z-10 flex min-h-0 w-full flex-1 flex-col items-center justify-center gap-2 px-4 py-3"><div className="flex w-full min-w-0 flex-col items-center gap-1.5 text-center">{icone && <Image src={icone} alt="" width={56} height={56} className="h-14 w-14" />}<h2 className="max-w-full truncate text-xl font-bold text-corail drop-shadow">{joueur.name || `${t("Joueur")} ${i + 1}`}</h2><p className="truncate text-xs text-ink-secondary">{joueur.championName || joueur.legendName || t("Légende non choisie")}</p>{joueur.battlefields[0] && <p className="truncate text-xs text-ink-muted">{joueur.battlefields[0]}</p>}</div>
        <div className="flex items-center justify-center gap-5"><button type="button" onClick={() => point(i, -1)} disabled={points <= 0} aria-label={`${t("Un point de moins")}, ${joueur.name || `${t("joueur")} ${i + 1}`}`} className={styles.boutonPoint}><Minus size={30} aria-hidden /></button><span className="min-w-28 text-center text-[88px] font-black leading-none tabular-nums text-white">{points}</span><button type="button" onClick={() => point(i, 1)} disabled={points >= state.maxPoints} aria-label={`${t("Un point de plus")}, ${joueur.name || `${t("joueur")} ${i + 1}`}`} className={styles.boutonPoint}><Plus size={30} aria-hidden /></button></div>
      </div>
    </section>;
  }

  return <div className={`${styles.page} ${styles.match} bg-canvas`}>
    {panneauJoueur(1, true)}
    <div className={styles.barreCentrale}>
      <button type="button" onClick={() => setEnMatch(false)} className={styles.actionCentrale}><ChevronLeft size={17} aria-hidden />{t("Réglages")}</button>
      <div className="flex min-w-0 flex-col items-center"><strong className="text-2xl font-black leading-none tabular-nums">{state.players[0].gamesWon} – {state.players[1].gamesWon}</strong><span className="text-[11px] text-ink-muted">{state.format} · {state.maxPoints} {t("pts")}</span>{retourEnvoi}</div>
      <button type="button" onClick={() => setDemandeGagnant(true)} className="min-h-12 bg-arcane px-3 py-2 text-sm font-bold text-canvas active:scale-[0.96]">{t("Fin de la manche")}</button>
      {derniereManche && <button type="button" onClick={annulerDerniereManche} className={styles.actionCentrale}><RotateCcw size={16} aria-hidden />{t("Annuler la dernière manche")}</button>}
    </div>
    {erreurEnvoi && <div role="alert" className={`${styles.erreurEnvoi} flex items-center justify-center gap-3 bg-error/10 px-3 py-2 text-xs text-error-light`}><span>{t("Modification non envoyée. Vérifiez votre connexion, puis réessayez.")}</span><button type="button" onClick={() => file.renvoyer()} className="min-h-11 font-bold underline">{t("Réessayer")}</button></div>}
    {panneauJoueur(0)}

    <Dialog open={demandeTerrain} onOpenChange={setDemandeTerrain}><DialogContent className="gap-3 rounded-none bg-surface"><DialogTitle className="text-center text-lg">{t("Champ de bataille de la manche suivante")}</DialogTitle><DialogDescription className="text-center">{t("Chacun choisit le sien. Laissez tel quel si vous rejouez le même.")}</DialogDescription>
      {/* Rien de retourné dans une boîte de dialogue : un menu natif ouvre sa liste
          à l'endroit alors que sa boîte est à l'envers, et plus personne ne sait
          quoi lire. Celui qui prend le téléphone répond pour les deux, chaque
          champ porte le nom de son joueur. */}
      {([0, 1] as const).map((i) => <label key={i} className="block">
        <span className="mb-1 block text-xs text-ink-muted">{state.players[i].name || `${t("Joueur")} ${i + 1}`}</span>
        <select name={`terrain-manche-${i + 1}`} autoComplete="off" value={state.players[i].battlefields[0] ?? ""} onChange={(e) => setJoueur(i, { battlefields: e.target.value ? [e.target.value] : [] })} className={champCls}><option value="">{t("Aucun")}</option>{terrains.map((b) => <option key={b} value={b}>{nomsZh(b)}</option>)}</select>
      </label>)}
      <MessageErreurListe message={erreursListes.terrains} relancer={chargerTerrains} libelle={t("Réessayer")} />
      <button type="button" onClick={() => setDemandeTerrain(false)} className="min-h-12 bg-arcane px-6 py-3 text-base font-bold text-canvas active:scale-[0.96]">{t("Continuer")}</button>
    </DialogContent></Dialog>

    <Dialog open={demandeGagnant} onOpenChange={setDemandeGagnant}><DialogContent className="gap-3 rounded-none bg-surface"><DialogTitle className="text-center text-lg">{t("Qui a gagné la manche ?")}</DialogTitle><DialogDescription className="text-center">{t("Choisissez le gagnant. Le score des manches sera mis à jour sur le stream.")}</DialogDescription><button type="button" onClick={() => finDeManche(0)} className="min-h-16 border border-hairline bg-canvas px-4 text-lg font-bold text-corail transition-colors hover:border-arcane active:scale-[0.96]">{state.players[0].name || `${t("Joueur")} 1`}</button><button type="button" onClick={() => finDeManche(1)} className="min-h-16 border border-hairline bg-canvas px-4 text-lg font-bold text-corail transition-colors hover:border-arcane active:scale-[0.96]">{state.players[1].name || `${t("Joueur")} 2`}</button><button type="button" onClick={() => setDemandeGagnant(false)} className="min-h-11 text-sm text-ink-secondary">{t("Annuler")}</button></DialogContent></Dialog>

    <Dialog open={demandeNouveauMatch} onOpenChange={setDemandeNouveauMatch}><DialogContent className="gap-3 rounded-none bg-surface"><DialogTitle className="text-center text-lg">{t("Match terminé")}</DialogTitle><DialogDescription className="text-center">{t("Préparer le match suivant ? Le résultat reste sur le stream jusqu'au lancement du nouveau match.")}</DialogDescription><button type="button" onClick={preparerMatchSuivant} className="min-h-12 bg-arcane px-6 py-3 text-base font-bold text-canvas active:scale-[0.96]">{t("Préparer le match suivant")}</button><button type="button" onClick={() => setDemandeNouveauMatch(false)} className={boutonSecondaire}>{t("Garder le résultat")}</button></DialogContent></Dialog>

  </div>;
}
