"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Camera, Check, ListChecks, Minus, Plus, ScanBarcode, Search, Settings2, Sparkles, Trash2, X } from "lucide-react";
import {
  CANAUX, ETATS, LANGUES, NOM_CANAL, NOM_ETAT, NOM_LANGUE, lireCodeCollector, lireEuros, lireNumeroSeul, varianteDeCarte,
  type Canal, type Etat, type Langue, type Variante,
} from "@/lib/boutique";

/**
 * Le scan du stock, sur téléphone, d'une main. Une carte : on la cadre, on touche,
 * l'OCR lit le code imprimé en bas à gauche (« VEN • 110/166 • EN »), la base
 * retrouve la carte, on confirme. Un scellé : le code-barres suffit.
 * Tout part en base au fil de l'eau : fermer l'onglet ne perd rien.
 */

interface Reglages { langue: Langue; etat: Etat; canal: Canal; extension: string }
interface Carte { id: string; name: string; set: string; riftboundId: string; imageUrl: string | null }
interface ArticleLot { id: string; title: string; setCode: string | null; language: Langue; condition: Etat | null; variant: Variante; quantity: number; price: number | null; type: "SINGLE" | "SEALED" }
interface Proposition {
  carte: Carte | null;
  candidats?: Carte[];
  langue: Langue;
  variante: Variante;
  lu: string;
  scelle?: { ean: string | null; titre: string; existant: boolean };
}

const REGLAGES_DEFAUT: Reglages = { langue: "FR", etat: "NM", canal: "DIRECT", extension: "" };
// Le gabarit a le format d'une carte (744 x 1039). Le code tient sur la ligne du
// bas, à gauche : 2 à 50 % de large, 94 à 99,5 % de haut (mesuré sur les images
// officielles). Essayé le 2 décembre 2026 sur cinq cartes : la zone large lisait
// 2 codes sur 5 et perdait le « a » des alt-art ; serrée et seuillée sur les
// pixels clairs (le texte est blanc), elle lit le suffixe.
const RATIO_CARTE = 744 / 1039;
type Zone = { x: number; y: number; l: number; h: number };

// Un champ de bataille est imprimé en paysage : il entre dans le gabarit tourné
// d'un quart de tour, dans un sens ou dans l'autre. Son code tient à 3,5-19 % de
// la longueur et 93-95 % de la hauteur de la carte (mesuré le 8 décembre 2026 sur
// les images officielles des six sets). `quart` = 1 : carte tournée vers la
// droite, le code tombe en haut à gauche du gabarit ; -1 : en bas à droite.
const CODE_PAYSAGE: Zone = { x: 0.02, y: 0.91, l: 0.3, h: 0.065 };
function zoneTournee(z: Zone, quart: 1 | -1): Zone {
  return quart === 1
    ? { x: 1 - z.y - z.h, y: z.x, l: z.h, h: z.l }
    : { x: z.y, y: 1 - z.x - z.l, l: z.h, h: z.l };
}

const ESSAIS: { zone: Zone; seuil: number | null; quart?: 1 | -1 }[] = [
  { zone: { x: 0.02, y: 0.94, l: 0.48, h: 0.055 }, seuil: 185 },
  { zone: { x: 0.02, y: 0.93, l: 0.5, h: 0.07 }, seuil: 150 },
  { zone: zoneTournee(CODE_PAYSAGE, 1), seuil: 185, quart: 1 },
  { zone: zoneTournee(CODE_PAYSAGE, -1), seuil: 185, quart: -1 },
  { zone: { x: 0, y: 0.86, l: 1, h: 0.14 }, seuil: null },
];

async function api<T>(url: string, init?: RequestInit): Promise<{ ok: true; data: T } | { ok: false; erreur: string; statut: number }> {
  try {
    const r = await fetch(url, { ...init, headers: init?.body && typeof init.body === "string" ? { "Content-Type": "application/json" } : undefined });
    const d = await r.json().catch(() => null);
    if (!r.ok) return { ok: false, erreur: d?.error ?? `Erreur ${r.status}`, statut: r.status };
    if (d === null || typeof d !== "object") return { ok: false, erreur: "Réponse illisible", statut: r.status };
    return { ok: true, data: d as T };
  } catch {
    return { ok: false, erreur: "Pas de réseau", statut: 0 };
  }
}

function vibrer() {
  if ("vibrate" in navigator) navigator.vibrate(40);
}

/**
 * L'image de la vidéo à l'instant du déclic, et la place de la vidéo à l'écran. Toutes les
 * lectures partent d'elle : relire la vidéo en direct à chaque essai prenait des images
 * prises jusqu'à plusieurs secondes après le clic (chargement de l'OCR, cinq lectures), quand
 * l'iPhone avait changé d'objectif ou de mise au point, et la photo envoyée à l'IA ne
 * montrait plus la carte visée (8 décembre 2026).
 */
function figer(video: HTMLVideoElement): { image: HTMLCanvasElement; cadre: DOMRect } {
  const image = document.createElement("canvas");
  image.width = video.videoWidth;
  image.height = video.videoHeight;
  image.getContext("2d")!.drawImage(video, 0, 0);
  return { image, cadre: video.getBoundingClientRect() };
}

/**
 * Recadre une zone de l'image figée (coordonnées relatives au gabarit) et l'agrandit
 * pour l'OCR. Avec un seuil, seuls les pixels plus clairs restent, en noir sur
 * blanc : le fond de l'illustration disparaît. Avec un quart, la zone est remise
 * droite : l'OCR ne lit qu'une ligne horizontale.
 */
function capturerZone(
  { image, cadre: conteneur }: ReturnType<typeof figer>,
  gabarit: DOMRect,
  zone: Zone,
  agrandir = 1,
  seuil: number | null = null,
  quart?: 1 | -1,
): HTMLCanvasElement {
  const echelle = Math.max(conteneur.width / image.width, conteneur.height / image.height);
  const decalX = (conteneur.width - image.width * echelle) / 2;
  const decalY = (conteneur.height - image.height * echelle) / 2;
  const sx = (gabarit.left - conteneur.left + gabarit.width * zone.x - decalX) / echelle;
  const sy = (gabarit.top - conteneur.top + gabarit.height * zone.y - decalY) / echelle;
  const sl = (gabarit.width * zone.l) / echelle;
  const sh = (gabarit.height * zone.h) / echelle;
  const c = document.createElement("canvas");
  c.width = Math.round(sl * agrandir);
  c.height = Math.round(sh * agrandir);
  const ctx = c.getContext("2d", { willReadFrequently: seuil != null })!;
  ctx.drawImage(image, sx, sy, sl, sh, 0, 0, c.width, c.height);
  if (seuil != null && c.width && c.height) {
    const img = ctx.getImageData(0, 0, c.width, c.height);
    const p = img.data;
    for (let i = 0; i < p.length; i += 4) {
      const v = 0.299 * p[i] + 0.587 * p[i + 1] + 0.114 * p[i + 2] > seuil ? 0 : 255;
      p[i] = p[i + 1] = p[i + 2] = v;
    }
    ctx.putImageData(img, 0, 0);
  }
  if (!quart) return c;
  const droite = document.createElement("canvas");
  droite.width = c.height;
  droite.height = c.width;
  const d = droite.getContext("2d")!;
  d.translate(droite.width / 2, droite.height / 2);
  d.rotate((-quart * Math.PI) / 2);
  d.drawImage(c, -c.width / 2, -c.height / 2);
  return droite;
}

export function Scanner() {
  const video = useRef<HTMLVideoElement>(null);
  const gabarit = useRef<HTMLDivElement>(null);
  const flux = useRef<MediaStream | null>(null);
  const ocr = useRef<Promise<import("tesseract.js").Worker> | null>(null);
  const [lot, setLot] = useState<{ id: string } | null>(null);
  const [articles, setArticles] = useState<ArticleLot[]>([]);
  const [reglages, setReglages] = useState<Reglages>(REGLAGES_DEFAUT);
  const [mode, setMode] = useState<"carte" | "scelle">("carte");
  const [ecran, setEcran] = useState<"camera" | "confirmation" | "recherche" | "lot" | "reglages">("camera");
  const [proposition, setProposition] = useState<Proposition | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [lecture, setLecture] = useState(false);
  const [erreurCamera, setErreurCamera] = useState<string | null>(null);
  const [derniere, setDerniere] = useState<string | null>(null);

  const chargerLot = useCallback(async () => {
    const r = await api<{ lot: { id: string; defaults: Partial<Reglages> }; articles: ArticleLot[] }>("/api/scan/lot");
    if (!r.ok) return setMessage(r.erreur);
    setLot(r.data.lot);
    setArticles(r.data.articles);
    setReglages((x) => ({ ...x, ...r.data.lot.defaults }));
  }, []);

  // Une micro-tâche après le montage : un setState lancé dans le corps même de
  // l'effet referait un rendu en cascade (règle react-hooks/set-state-in-effect).
  useEffect(() => { void Promise.resolve().then(chargerLot); }, [chargerLot]);

  // La caméra ne tourne que sur l'écran de visée : elle chauffe le téléphone et vide la batterie.
  useEffect(() => {
    if (ecran !== "camera") return;
    let annule = false;
    (async () => {
      try {
        const s = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 }, height: { ideal: 1080 } },
          audio: false,
        });
        if (annule) return s.getTracks().forEach((t) => t.stop());
        flux.current = s;
        if (video.current) {
          video.current.srcObject = s;
          await video.current.play().catch(() => {});
        }
        setErreurCamera(null);
      } catch (e) {
        setErreurCamera(e instanceof Error && e.name === "NotAllowedError" ? "Autorise la caméra pour scanner (réglages du navigateur)." : "Caméra indisponible sur cet appareil.");
      }
    })();
    return () => {
      annule = true;
      flux.current?.getTracks().forEach((t) => t.stop());
      flux.current = null;
    };
  }, [ecran]);


  async function enregistrerReglages(r: Reglages) {
    setReglages(r);
    if (lot) await api("/api/scan/lot", { method: "PATCH", body: JSON.stringify({ id: lot.id, defaults: r }) });
    setEcran("camera");
  }

  function lecteurOcr() {
    ocr.current ??= import("tesseract.js").then(async ({ createWorker, PSM }) => {
      const w = await createWorker("eng");
      // Une seule ligne, et seulement les caractères d'un code : le reste de la
      // carte ne fait que du bruit. Le « a » minuscule est le suffixe des alt-art.
      await w.setParameters({ tessedit_char_whitelist: "ABCDEFGHIJKLMNOPQRSTUVWXYZa0123456789/*•·.- ", tessedit_pageseg_mode: PSM.SINGLE_LINE });
      return w;
    });
    return ocr.current;
  }

  /** Le code lu en entier, sinon le numéro et le total seuls (lettres perdues par l'OCR). */
  async function chercherParCode(texte: string): Promise<Proposition | null> {
    const code = lireCodeCollector(texte);
    const seul = code ?? lireNumeroSeul(texte);
    if (!seul) return null;
    const numero = `${seul.numero}${seul.suffixe}`;
    const set = code?.set ?? "";
    const url = `/api/boutique/cartes?numero=${encodeURIComponent(numero)}&total=${seul.total}`;
    let r = await api<Carte[]>(set ? `${url}&set=${set}` : url);
    // L'OCR écorche parfois l'extension (« SED » pour SFD) : le total suffit alors à la retrouver.
    if (set && r.ok && r.data.length === 0) r = await api<Carte[]>(url);
    if (!r.ok || r.data.length === 0) return null;
    return {
      carte: r.data[0],
      candidats: r.data,
      langue: code?.langue ?? reglages.langue,
      variante: varianteDeCarte(r.data[0].riftboundId),
      lu: `${set || "?"} ${numero}/${seul.total}`,
    };
  }

  async function capturer() {
    const v = video.current;
    const g = gabarit.current?.getBoundingClientRect();
    if (!v || !g || !v.videoWidth) return;
    const photo = figer(v);
    // L'écran garde l'image lue pendant la lecture, au lieu d'une vidéo qui a déjà bougé.
    v.pause();
    setLecture(true);
    setMessage(null);
    try {
      const worker = await lecteurOcr();
      // Du plus précis au plus large : si la carte n'était pas tout à fait dans
      // le gabarit, la dernière zone prend toute la bande du bas.
      for (const { zone, seuil, quart } of ESSAIS) {
        const image = capturerZone(photo, g, zone, 3, seuil, quart);
        const { data } = await worker.recognize(image);
        const p = await chercherParCode(data.text);
        if (p) {
          vibrer();
          setProposition(p);
          setEcran("confirmation");
          return;
        }
      }
      setDerniere(capturerZone(photo, g, { x: 0, y: 0, l: 1, h: 1 }, 1).toDataURL("image/jpeg", 0.85));
      setMessage("Code non lu. Essaie l'IA ou cherche la carte par son nom.");
      setEcran("recherche");
    } catch (e) {
      setMessage(`Lecture impossible : ${e instanceof Error ? e.message : "erreur inconnue"}`);
      // On reste sur la visée : la vidéo repart. Les deux autres issues changent d'écran.
      v.play().catch((err) => console.warn("[scan] la vidéo ne repart pas :", err));
    } finally {
      setLecture(false);
    }
  }

  async function essayerIa() {
    if (!derniere) return;
    setLecture(true);
    const r = await api<{ setCode: string; number: string; name: string; language: string }>("/api/scan/vision", {
      method: "POST",
      body: JSON.stringify({ image: derniere }),
    });
    setLecture(false);
    if (!r.ok) return setMessage(r.erreur);
    const numero = /^0*(\d{1,3})([a*]?)$/i.exec(r.data.number.trim());
    const cartes = r.data.setCode && numero
      ? await api<Carte[]>(`/api/boutique/cartes?set=${encodeURIComponent(r.data.setCode)}&numero=${encodeURIComponent(numero[1] + numero[2].toLowerCase())}`)
      : null;
    if (cartes?.ok && cartes.data.length) {
      setProposition({
        carte: cartes.data[0],
        candidats: cartes.data,
        variante: varianteDeCarte(cartes.data[0].riftboundId),
        lu: `IA : ${r.data.setCode} ${r.data.number}`,
        langue: (LANGUES as readonly string[]).includes(r.data.language) ? (r.data.language as Langue) : reglages.langue,
      });
      setEcran("confirmation");
    } else {
      setMessage(r.data.name ? `L'IA lit « ${r.data.name} » sans code sûr : cherche-la ci-dessous.` : "L'IA n'a rien lu de sûr.");
    }
  }

  async function traiterEan(code: string) {
    const r = await api<{ article: { title: string; setCode: string | null; language: Langue } | null }>(`/api/scan/ean?code=${code}`);
    if (!r.ok) {
      setMessage(r.erreur);
      return;
    }
    setProposition({
      carte: null,
      langue: r.data.article?.language ?? reglages.langue,
      variante: "NORMAL",
      lu: `EAN ${code}`,
      scelle: { ean: code, titre: r.data.article?.title ?? "", existant: !!r.data.article },
    });
    setEcran("confirmation");
  }

  // Mode scellé : lecture continue du code-barres. BarcodeDetector quand le
  // navigateur l'a (Chrome Android), sinon ZXing (Safari iPhone n'a pas l'API).
  useEffect(() => {
    if (ecran !== "camera" || mode !== "scelle" || erreurCamera) return;
    let fini = false;
    let arret: (() => void) | null = null;
    const trouve = (code: string) => {
      if (fini) return;
      fini = true;
      vibrer();
      traiterEan(code);
    };
    (async () => {
      const v = video.current;
      if (!v) return;
      const Detecteur = (window as unknown as { BarcodeDetector?: new (o: object) => { detect: (s: HTMLVideoElement) => Promise<{ rawValue: string }[]> } }).BarcodeDetector;
      if (Detecteur) {
        const d = new Detecteur({ formats: ["ean_13", "ean_8", "upc_a", "upc_e"] });
        const boucle = async () => {
          if (fini) return;
          const codes = await d.detect(v).catch(() => []);
          if (codes[0]?.rawValue) return trouve(codes[0].rawValue);
          setTimeout(boucle, 250);
        };
        boucle();
      } else {
        const { BrowserMultiFormatReader } = await import("@zxing/browser");
        const lecteur = new BrowserMultiFormatReader();
        const controles = await lecteur.decodeFromVideoElement(v, (resultat) => {
          if (resultat) trouve(resultat.getText());
        });
        arret = () => controles.stop();
        if (fini) arret();
      }
    })();
    return () => { fini = true; arret?.(); };
    // traiterEan lit l'état courant : on ne relance pas la boucle quand il change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ecran, mode, erreurCamera]);

  async function ajouter(p: Proposition, choix: { carte: Carte | null; quantite: number; etat: Etat; langue: Langue; foil: boolean; prix: string; titre: string; setCode: string }) {
    if (!lot) return;
    const prix = choix.prix.trim() ? lireEuros(choix.prix) : null;
    if (choix.prix.trim() && prix == null) return setMessage("Prix illisible : écris 2,50 par exemple.");
    const corps = p.scelle
      ? { batchId: lot.id, type: "SEALED", ean: p.scelle.ean, title: choix.titre, setCode: choix.setCode, language: choix.langue, channel: reglages.canal, quantity: choix.quantite, price: prix }
      : { batchId: lot.id, type: "SINGLE", cardId: choix.carte!.id, language: choix.langue, condition: choix.etat, variant: choix.foil && varianteDeCarte(choix.carte!.riftboundId) === "NORMAL" ? "FOIL" : varianteDeCarte(choix.carte!.riftboundId), channel: reglages.canal, quantity: choix.quantite, price: prix };
    const r = await api("/api/scan/lot/articles", { method: "POST", body: JSON.stringify(corps) });
    if (!r.ok) return setMessage(r.erreur);
    vibrer();
    setMessage(`Ajouté : ${choix.quantite} × ${p.scelle ? choix.titre : choix.carte!.name}`);
    setProposition(null);
    await chargerLot();
    setEcran("camera");
  }

  async function retirer(id: string) {
    const r = await api(`/api/scan/lot/articles?id=${id}`, { method: "DELETE" });
    if (!r.ok) return setMessage(r.erreur);
    await chargerLot();
  }

  async function validerLot() {
    if (!lot || !confirm("Valider le lot ? Les articles rejoignent la boutique (ceux sans prix restent à pricer).")) return;
    const r = await api<{ fusionnes: number; crees: number; aPricer: number }>("/api/scan/lot/valider", { method: "POST", body: JSON.stringify({ batchId: lot.id }) });
    if (!r.ok) return setMessage(r.erreur);
    setMessage(`Lot validé : ${r.data.crees} nouveau(x), ${r.data.fusionnes} ajouté(s) à l'existant, ${r.data.aPricer} à pricer.`);
    await chargerLot();
    setEcran("camera");
  }

  const total = articles.reduce((s, a) => s + a.quantity, 0);

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black text-ink" style={{ paddingTop: "env(safe-area-inset-top)" }}>
      {/* Bandeau du haut : mode et réglages, à portée du pouce gauche. */}
      <div className="flex items-center gap-2 bg-canvas px-3 py-2">
        <div className="flex flex-1 gap-1 rounded-xl bg-surface p-1" role="group" aria-label="Que scanner">
          {(["carte", "scelle"] as const).map((m) => (
            <button
              key={m}
              onClick={() => { setMode(m); setEcran("camera"); }}
              aria-pressed={mode === m}
              className={`flex h-11 flex-1 items-center justify-center gap-2 rounded-lg text-sm font-semibold ${mode === m ? "bg-surface-raised text-ink" : "text-ink-muted"}`}
            >
              {m === "carte" ? <Camera className="h-4 w-4" aria-hidden="true" /> : <ScanBarcode className="h-4 w-4" aria-hidden="true" />}
              {m === "carte" ? "Carte" : "Scellé"}
            </button>
          ))}
        </div>
        <button onClick={() => setEcran("reglages")} aria-label="Réglages du lot" className="flex h-12 w-12 items-center justify-center rounded-xl bg-surface text-ink">
          <Settings2 className="h-5 w-5" />
        </button>
      </div>
      <p className="bg-canvas px-4 pb-2 text-xs text-ink-muted">
        {NOM_LANGUE[reglages.langue]}, {reglages.etat}, {NOM_CANAL[reglages.canal]}{reglages.extension ? `, ${reglages.extension}` : ""}
      </p>

      {message && (
        <div role="status" className="flex items-start gap-2 bg-surface-raised px-4 py-3 text-sm text-ink">
          <span className="flex-1">{message}</span>
          <button onClick={() => setMessage(null)} aria-label="Fermer le message" className="text-ink-muted"><X className="h-4 w-4" /></button>
        </div>
      )}

      <div className="relative min-h-0 flex-1 overflow-hidden">
        {ecran === "camera" && (
          <>
            <video ref={video} playsInline muted autoPlay className="absolute inset-0 h-full w-full object-cover" />
            {erreurCamera ? (
              <p className="absolute inset-x-6 top-1/3 text-center text-ink">{erreurCamera}</p>
            ) : (
              // Le cadre se mesure sur la zone de la caméra, pas sur l'écran : à 62dvh, sur
              // un 375 x 548 avec un message affiché, il faisait 340 px de haut pour 308 de
              // place, et le code sortait de la vidéo. 3,5rem laissent une ligne sous le cadre.
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center [container-type:size]">
                {mode === "carte" ? (
                  <div
                    ref={gabarit}
                    className="relative rounded-xl border-2 border-arcane shadow-[0_0_0_200vmax_rgba(0,0,0,0.55)]"
                    style={{ width: `min(78cqw, calc((100cqh - 3.5rem) * ${RATIO_CARTE}))`, aspectRatio: `${RATIO_CARTE}` }}
                  >
                    {/* L'OCR lit la vidéo elle-même : ce texte posé sur le cadre ne le gêne pas. */}
                    <span className="absolute inset-x-[3%] top-[3%] rounded-md bg-black/70 px-2 py-1 text-center text-xs text-ink">
                      Champ de bataille : tourne-le pour remplir le cadre
                    </span>
                    <span className="absolute bottom-[1%] left-[1%] h-[8.5%] w-[57%] rounded border border-dashed border-corail" aria-hidden="true" />
                    <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap text-xs text-ink">Le code en bas à gauche, dans le pointillé</span>
                  </div>
                ) : (
                  <div className="h-32 w-[80vw] rounded-xl border-2 border-arcane shadow-[0_0_0_200vmax_rgba(0,0,0,0.55)]">
                    <span className="block pt-36 text-center text-xs text-ink">Vise le code-barres, la lecture est automatique</span>
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {ecran === "confirmation" && proposition && (
          <Confirmation p={proposition} reglages={reglages} onAnnuler={() => { setProposition(null); setEcran("camera"); }} onValider={(c) => ajouter(proposition, c)} />
        )}

        {ecran === "recherche" && (
          <RechercheCarte
            extension={reglages.extension}
            iaPossible={!!derniere}
            lecture={lecture}
            onIa={essayerIa}
            onChoix={(c) => { setProposition({ carte: c, langue: reglages.langue, variante: varianteDeCarte(c.riftboundId), lu: "recherche" }); setEcran("confirmation"); }}
            onRetour={() => setEcran("camera")}
          />
        )}

        {ecran === "lot" && (
          <div className="h-full overflow-y-auto bg-canvas p-4">
            <h1 className="text-xl font-bold text-ink">Lot en cours ({total})</h1>
            <ul className="mt-3 divide-y divide-hairline rounded-xl bg-surface">
              {articles.map((a) => (
                <li key={a.id} className="flex items-center gap-3 p-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-ink">{a.quantity} × {a.title}</p>
                    <p className="text-xs text-ink-muted">{[a.setCode, a.language, a.condition, a.variant !== "NORMAL" ? a.variant : null, a.price == null ? "à pricer" : `${(a.price / 100).toFixed(2).replace(".", ",")} €`].filter(Boolean).join(", ")}</p>
                  </div>
                  <button onClick={() => retirer(a.id)} aria-label={`Retirer ${a.title}`} className="flex h-11 w-11 items-center justify-center rounded-lg text-ink-muted"><Trash2 className="h-5 w-5" /></button>
                </li>
              ))}
              {articles.length === 0 && <li className="p-4 text-center text-ink-muted">Rien de scanné pour l&apos;instant.</li>}
            </ul>
            <button disabled={articles.length === 0} onClick={validerLot} className="mt-4 h-14 w-full rounded-xl bg-arcane text-lg font-semibold text-canvas disabled:opacity-40">
              Valider le lot
            </button>
          </div>
        )}

        {ecran === "reglages" && <PanneauReglages initial={reglages} onValider={enregistrerReglages} onAnnuler={() => setEcran("camera")} />}
      </div>

      {/* Barre du bas, pour le pouce : le lot, la capture, la recherche. */}
      <div className="grid grid-cols-3 items-center gap-2 bg-canvas px-3 py-3" style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}>
        <button onClick={() => setEcran(ecran === "lot" ? "camera" : "lot")} className="flex h-14 flex-col items-center justify-center rounded-xl bg-surface text-xs text-ink">
          <ListChecks className="h-5 w-5" aria-hidden="true" />Lot ({total})
        </button>
        {mode === "carte" && ecran === "camera" ? (
          <button
            onClick={capturer}
            disabled={lecture || !!erreurCamera}
            aria-label="Scanner la carte"
            className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border-4 border-ink bg-arcane text-canvas disabled:opacity-50"
          >
            {lecture ? <span className="text-xs font-semibold">Lecture…</span> : <Camera className="h-8 w-8" aria-hidden="true" />}
          </button>
        ) : (
          <button onClick={() => setEcran("camera")} className="mx-auto flex h-14 w-full items-center justify-center rounded-xl bg-surface text-sm text-ink">Caméra</button>
        )}
        <button onClick={() => { setDerniere(null); setEcran("recherche"); }} className="flex h-14 flex-col items-center justify-center rounded-xl bg-surface text-xs text-ink">
          <Search className="h-5 w-5" aria-hidden="true" />Par nom
        </button>
      </div>
    </div>
  );
}

function Confirmation({ p, reglages, onAnnuler, onValider }: {
  p: Proposition;
  reglages: Reglages;
  onAnnuler: () => void;
  onValider: (c: { carte: Carte | null; quantite: number; etat: Etat; langue: Langue; foil: boolean; prix: string; titre: string; setCode: string }) => void;
}) {
  // L'OCR propose, Allan tranche : les autres impressions du même numéro restent à un geste.
  const [carte, setCarte] = useState<Carte | null>(p.carte);
  const variante = carte ? varianteDeCarte(carte.riftboundId) : "NORMAL";
  // Du texte, pour qu'on puisse effacer le chiffre avant d'en taper un autre : une carte
  // scannée une fois vaut une pile entière (demande d'Allan, 8 décembre 2026).
  const [quantite, setQuantite] = useState("1");
  const nombre = Number(quantite);
  const quantiteOk = Number.isInteger(nombre) && nombre >= 1 && nombre <= 999;
  const [etat, setEtat] = useState<Etat>(reglages.etat);
  const [langue, setLangue] = useState<Langue>(p.langue);
  const [foil, setFoil] = useState(false);
  const [prix, setPrix] = useState("");
  const [titre, setTitre] = useState(p.scelle?.titre ?? "");
  const [setCode, setSetCode] = useState(reglages.extension);
  const champ = "h-12 w-full rounded-xl border border-hairline-field bg-surface px-3 text-base text-ink";

  return (
    <div className="h-full overflow-y-auto bg-canvas p-4">
      <div className="flex gap-4">
        {carte?.imageUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={`${carte.imageUrl}${carte.imageUrl.includes("?") ? "&" : "?"}w=240&auto=format`} alt={carte.name} className="w-28 shrink-0 rounded-lg" />
        )}
        <div className="min-w-0">
          <p className="text-xl font-bold text-ink">{carte?.name ?? (p.scelle?.existant ? p.scelle.titre : "Nouveau produit scellé")}</p>
          {carte && <p className="text-sm text-ink-muted">{carte.riftboundId}</p>}
          <p className="mt-1 text-xs text-ink-muted">Lu : {p.lu}{variante !== "NORMAL" ? `, ${variante}` : ""}</p>
        </div>
      </div>
      {p.candidats && p.candidats.length > 1 && (
        <div className="mt-3">
          <p className="mb-1 text-sm text-ink-secondary">Pas la bonne impression ?</p>
          <div className="flex flex-wrap gap-1">
            {p.candidats.map((c) => (
              <button key={c.id} onClick={() => setCarte(c)} aria-pressed={carte?.id === c.id} className={`h-11 rounded-lg px-3 text-sm font-semibold ${carte?.id === c.id ? "bg-arcane text-canvas" : "bg-surface text-ink"}`}>
                {c.riftboundId}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="mt-5 space-y-4">
        {p.scelle && !p.scelle.existant && (
          <>
            <label className="block text-sm text-ink-secondary">Nom du produit
              <input className={`${champ} mt-1`} value={titre} onChange={(e) => setTitre(e.target.value)} placeholder="Display Radiance (24 boosters)" />
            </label>
            <label className="block text-sm text-ink-secondary">Extension
              <input className={`${champ} mt-1`} value={setCode} onChange={(e) => setSetCode(e.target.value.toUpperCase())} placeholder="RAD" />
            </label>
          </>
        )}
        <div className="flex items-center justify-between">
          <label htmlFor="quantite-scan" className="text-ink-secondary">Quantité</label>
          <div className="flex items-center gap-2">
            <button onClick={() => setQuantite((q) => String(Math.max(1, (Number(q) || 1) - 1)))} aria-label="Un de moins" className="flex h-14 w-14 items-center justify-center rounded-xl bg-surface text-ink"><Minus className="h-6 w-6" /></button>
            <input
              id="quantite-scan"
              inputMode="numeric"
              value={quantite}
              onChange={(e) => setQuantite(e.target.value.replace(/\D/g, "").slice(0, 3))}
              onFocus={(e) => e.target.select()}
              className="h-14 w-20 rounded-xl border border-hairline-field bg-surface text-center text-2xl font-bold tabular-nums text-ink"
            />
            <button onClick={() => setQuantite((q) => String(Math.min(999, (Number(q) || 0) + 1)))} aria-label="Un de plus" className="flex h-14 w-14 items-center justify-center rounded-xl bg-surface text-ink"><Plus className="h-6 w-6" /></button>
          </div>
        </div>
        {!p.scelle && (
          <div>
            <p className="mb-2 text-sm text-ink-secondary">État</p>
            <div className="grid grid-cols-6 gap-1">
              {ETATS.map((e) => (
                <button key={e} onClick={() => setEtat(e)} aria-pressed={etat === e} title={NOM_ETAT[e]} className={`h-12 rounded-lg text-sm font-semibold ${etat === e ? "bg-arcane text-canvas" : "bg-surface text-ink"}`}>{e}</button>
              ))}
            </div>
          </div>
        )}
        <div>
          <p className="mb-2 text-sm text-ink-secondary">Langue</p>
          <div className="grid grid-cols-3 gap-1">
            {LANGUES.map((l) => (
              <button key={l} onClick={() => setLangue(l)} aria-pressed={langue === l} className={`h-12 rounded-lg text-sm font-semibold ${langue === l ? "bg-arcane text-canvas" : "bg-surface text-ink"}`}>{l}</button>
            ))}
          </div>
        </div>
        {!p.scelle && variante === "NORMAL" && (
          <label className="flex h-12 items-center gap-3 text-ink">
            <input type="checkbox" checked={foil} onChange={(e) => setFoil(e.target.checked)} className="h-6 w-6" /> Foil
          </label>
        )}
        <label className="block text-sm text-ink-secondary">Prix (€, facultatif)
          <input className={`${champ} mt-1`} inputMode="decimal" value={prix} onChange={(e) => setPrix(e.target.value)} placeholder="vide = à pricer plus tard" />
        </label>
      </div>

      <div className="mt-6 grid grid-cols-[1fr_2fr] gap-2">
        <button onClick={onAnnuler} className="h-14 rounded-xl bg-surface font-semibold text-ink">Annuler</button>
        <button
          onClick={() => onValider({ carte, quantite: nombre, etat, langue, foil, prix, titre, setCode })}
          disabled={!quantiteOk || (!!p.scelle && !titre.trim())}
          className="flex h-14 items-center justify-center gap-2 rounded-xl bg-arcane text-lg font-semibold text-canvas disabled:opacity-40"
        >
          <Check className="h-5 w-5" aria-hidden="true" /> Valider
        </button>
      </div>
    </div>
  );
}

function RechercheCarte({ extension, iaPossible, lecture, onIa, onChoix, onRetour }: {
  extension: string;
  iaPossible: boolean;
  lecture: boolean;
  onIa: () => void;
  onChoix: (c: Carte) => void;
  onRetour: () => void;
}) {
  const [q, setQ] = useState("");
  const [cartes, setCartes] = useState<Carte[]>([]);
  const [erreur, setErreur] = useState<string | null>(null);
  useEffect(() => {
    if (q.trim().length < 2) return;
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      try {
        const r = await fetch(`/api/boutique/cartes?q=${encodeURIComponent(q)}${extension ? `&set=${extension}` : ""}`, { signal: ctrl.signal });
        const d = await r.json().catch(() => null);
        if (!r.ok || !Array.isArray(d)) return setErreur(d?.error ?? `Recherche impossible (${r.status})`);
        setErreur(null);
        setCartes(d);
      } catch {
        // Requête annulée par une frappe plus récente : rien à afficher.
      }
    }, 250);
    return () => { clearTimeout(t); ctrl.abort(); };
  }, [q, extension]);

  return (
    <div className="flex h-full flex-col bg-canvas p-4">
      {iaPossible && (
        <button onClick={onIa} disabled={lecture} className="mb-3 flex h-12 items-center justify-center gap-2 rounded-xl bg-surface font-semibold text-ink disabled:opacity-50">
          <Sparkles className="h-5 w-5" aria-hidden="true" /> {lecture ? "Lecture par l'IA…" : "Essayer avec l'IA"}
        </button>
      )}
      <label htmlFor="recherche-scan" className="text-sm text-ink-secondary">Nom de la carte (anglais){extension ? `, extension ${extension}` : ""}</label>
      <input
        id="recherche-scan"
        autoFocus
        value={q}
        onChange={(e) => setQ(e.target.value)}
        className="mt-1 h-12 rounded-xl border border-hairline-field bg-surface px-3 text-base text-ink"
        placeholder="Jinx, Kai'Sa…"
      />
      {erreur && <p role="alert" className="mt-2 text-sm text-error">{erreur}</p>}
      <ul className="mt-3 min-h-0 flex-1 divide-y divide-hairline overflow-y-auto rounded-xl bg-surface">
        {cartes.map((c) => (
          <li key={c.id}>
            <button onClick={() => onChoix(c)} className="flex w-full items-center gap-3 p-3 text-left">
              {c.imageUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={`${c.imageUrl}${c.imageUrl.includes("?") ? "&" : "?"}w=80&auto=format`} alt="" className="h-14 w-10 rounded object-cover" />
              )}
              <span className="min-w-0">
                <span className="block truncate font-semibold text-ink">{c.name}</span>
                <span className="text-xs text-ink-muted">{c.riftboundId}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <button onClick={onRetour} className="mt-3 h-12 rounded-xl bg-surface font-semibold text-ink">Retour à la caméra</button>
    </div>
  );
}

function PanneauReglages({ initial, onValider, onAnnuler }: { initial: Reglages; onValider: (r: Reglages) => void; onAnnuler: () => void }) {
  const [r, setR] = useState(initial);
  const groupe = <T extends string>(titre: string, valeurs: readonly T[], courant: T, nom: (v: T) => string, maj: (v: T) => void) => (
    <div>
      <p className="mb-2 text-sm text-ink-secondary">{titre}</p>
      <div className="grid grid-cols-3 gap-1">
        {valeurs.map((v) => (
          <button key={v} onClick={() => maj(v)} aria-pressed={courant === v} className={`h-12 rounded-lg text-sm font-semibold ${courant === v ? "bg-arcane text-canvas" : "bg-surface text-ink"}`}>{nom(v)}</button>
        ))}
      </div>
    </div>
  );
  return (
    <div className="h-full space-y-5 overflow-y-auto bg-canvas p-4">
      <h1 className="text-xl font-bold text-ink">Réglages du lot</h1>
      {groupe("Langue par défaut", LANGUES, r.langue, (v) => NOM_LANGUE[v], (v) => setR({ ...r, langue: v }))}
      {groupe("État par défaut", ETATS, r.etat, (v) => v, (v) => setR({ ...r, etat: v }))}
      {groupe("Canal", CANAUX, r.canal, (v) => NOM_CANAL[v], (v) => setR({ ...r, canal: v }))}
      <label className="block text-sm text-ink-secondary">Extension probable (accélère la recherche)
        <input value={r.extension} onChange={(e) => setR({ ...r, extension: e.target.value.toUpperCase().slice(0, 5) })} className="mt-1 h-12 w-full rounded-xl border border-hairline-field bg-surface px-3 text-base text-ink" placeholder="VEN, RAD…" />
      </label>
      <div className="grid grid-cols-[1fr_2fr] gap-2 pt-2">
        <button onClick={onAnnuler} className="h-14 rounded-xl bg-surface font-semibold text-ink">Annuler</button>
        <button onClick={() => onValider(r)} className="h-14 rounded-xl bg-arcane text-lg font-semibold text-canvas">Enregistrer</button>
      </div>
    </div>
  );
}
