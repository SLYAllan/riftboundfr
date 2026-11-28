"use client";
import { useEffect } from "react";
import { echelleOverlay } from "@/lib/overlay";

/**
 * Met la toile 1920x1080 à la taille de la source d'OBS.
 *
 * Sans ça, une source réglée à autre chose que 1920x1080 gardait la toile ancrée en
 * haut à gauche : le décor débordait à droite et tout l'overlay paraissait poussé
 * vers la droite. Le facteur est posé en variable CSS, le centrage est fait par la
 * feuille de style. Partagé par l'overlay du match et les écrans du stream.
 */
export function useEchelle() {
  useEffect(() => {
    const poser = () => {
      const e = echelleOverlay(window.innerWidth, window.innerHeight);
      document.documentElement.style.setProperty("--echelle-overlay", String(e));
    };
    poser();
    window.addEventListener("resize", poser);
    return () => window.removeEventListener("resize", poser);
  }, []);
}
