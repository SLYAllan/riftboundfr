"use client";
import { useEffect, useRef, useState } from "react";
import { Check, Copy, RotateCw } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import type { ClassesTableau } from "./ecrans-stream";

type Fond = "damier" | "sombre" | "clair";

// Le damier dit où la page est transparente, comme dans les éditeurs d'overlay ; les deux
// fonds unis montrent le rendu sur une scène sombre ou claire.
const FONDS: Record<Fond, string> = {
  damier: "repeating-conic-gradient(#2a303b 0% 25%, #1b2029 0% 50%) 50% / 24px 24px",
  sombre: "#0b0f17",
  clair: "#e8eaee",
};

/**
 * L'aperçu en direct, à côté des réglages, comme dans les éditeurs d'overlay des
 * plateformes de stream : sans lui, il fallait aller dans OBS pour voir l'effet d'un
 * réglage. C'est la vraie page de l'écran choisi, dans un cadre réduit ; elle relit l'état
 * comme dans OBS. Le match passe par `?apercu=1` : la nouvelle version, sans caméra.
 */
export function ApercuOverlay({ urlOverlay, classes }: { urlOverlay: string; classes: ClassesTableau }) {
  const t = useT();
  const ecrans = [
    { cle: "match", libelle: t("Match"), apercu: "?apercu=1", obs: "" },
    { cle: "compact", libelle: t("Compact"), apercu: "?apercu=1&compact=1", obs: "?compact=1" },
    { cle: "decklist1", libelle: `${t("Decklist")} 1`, apercu: "/decklist?joueur=1", obs: "/decklist?joueur=1" },
    { cle: "decklist2", libelle: `${t("Decklist")} 2`, apercu: "/decklist?joueur=2", obs: "/decklist?joueur=2" },
    { cle: "metagame", libelle: t("Metagame"), apercu: "/metagame", obs: "/metagame" },
    { cle: "casters", libelle: t("Casters"), apercu: "/casters", obs: "/casters" },
  ];
  const [choix, setChoix] = useState("match");
  const [fond, setFond] = useState<Fond>("damier");
  const [rejeu, setRejeu] = useState(0);
  const [copie, setCopie] = useState<"repos" | "copie" | "echec">("repos");
  const boite = useRef<HTMLDivElement | null>(null);
  const [echelle, setEchelle] = useState(0.25);

  // La page fait 1920 x 1080 : on la réduit à la largeur du cadre, quelle qu'elle soit.
  useEffect(() => {
    const el = boite.current;
    if (!el) return;
    const mesure = new ResizeObserver(([e]) => setEchelle(e.contentRect.width / 1920));
    mesure.observe(el);
    return () => mesure.disconnect();
  }, []);

  const ecran = ecrans.find((e) => e.cle === choix) ?? ecrans[0];
  const lienObs = `${urlOverlay}${ecran.obs}`;

  return (
    <section aria-label={t("Aperçu en direct")} className="rounded-xl border border-hairline bg-surface p-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-xl font-semibold">{t("Aperçu en direct")}</h2>
        <button onClick={() => setRejeu((n) => n + 1)} className={classes.vide} title={t("Recharge l’écran et rejoue son animation d’entrée")}>
          <RotateCw size={15} aria-hidden />
          {t("Rejouer")}
        </button>
      </div>

      <div role="tablist" aria-label={t("Écran à prévisualiser")} className="mt-2 flex flex-wrap gap-1">
        {ecrans.map((e) => (
          <button
            key={e.cle}
            role="tab"
            aria-selected={e.cle === choix}
            onClick={() => setChoix(e.cle)}
            className={`min-h-9 rounded-md px-2 text-[13px] transition-colors duration-150 ${e.cle === choix ? "bg-arcane font-medium text-canvas" : "text-ink-secondary hover:bg-surface-raised"}`}
          >
            {e.libelle}
          </button>
        ))}
      </div>

      <div ref={boite} className="relative mt-2 w-full overflow-hidden rounded-lg border border-hairline" style={{ aspectRatio: "16 / 9", background: FONDS[fond] }}>
        <iframe
          key={`${ecran.cle}-${rejeu}`}
          src={`${urlOverlay}${ecran.apercu}`}
          title={`${t("Aperçu")} : ${ecran.libelle}`}
          tabIndex={-1}
          className="pointer-events-none absolute left-0 top-0 border-0"
          style={{ width: 1920, height: 1080, transform: `scale(${echelle})`, transformOrigin: "0 0" }}
        />
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-2">
        <span className="text-xs text-ink-muted">{t("Fond")}</span>
        {(Object.keys(FONDS) as Fond[]).map((f) => (
          <button
            key={f}
            onClick={() => setFond(f)}
            aria-pressed={fond === f}
            aria-label={f === "damier" ? t("Fond transparent") : f === "sombre" ? t("Fond sombre") : t("Fond clair")}
            className={`size-7 rounded-md border ${fond === f ? "border-arcane ring-2 ring-arcane" : "border-hairline"}`}
            style={{ background: FONDS[f] }}
          />
        ))}
      </div>

      <div className="mt-3 flex items-center gap-2">
        <code className="min-w-0 flex-1 truncate rounded-lg bg-surface-raised px-3 py-2 text-xs">{lienObs}</code>
        <button
          onClick={() => {
            navigator.clipboard.writeText(lienObs).then(
              () => setCopie("copie"),
              () => setCopie("echec"),
            );
            setTimeout(() => setCopie("repos"), 2000);
          }}
          className={`${classes.vide} min-w-[7.5rem]`}
        >
          {copie === "copie" ? <Check size={15} aria-hidden /> : <Copy size={15} aria-hidden />}
          {copie === "copie" ? t("Copié") : copie === "echec" ? t("Copie impossible") : t("Copier")}
        </button>
      </div>
      <p role="status" aria-live="polite" className="sr-only">{copie === "copie" ? t("Copié") : copie === "echec" ? t("Copie impossible") : ""}</p>
      <p className="mt-2 text-xs text-ink-muted">{t("Le lien à coller dans OBS pour cet écran : une source Navigateur de 1920 × 1080.")}</p>
    </section>
  );
}
