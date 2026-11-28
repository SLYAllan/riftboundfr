"use client";
import { useEffect, useState } from "react";

/**
 * Compteur à poser en clé React sur ce qui doit rejouer son entrée quand OBS met la
 * source à l'antenne.
 *
 * On écoute `obsSourceActiveChanged` et pas `obsSourceVisibleChanged` : le second se
 * déclenche aussi dans l'aperçu du mode studio, et l'animation se serait jouée hors
 * antenne, laissant un écran figé au moment de passer en direct. Hors d'OBS,
 * l'événement n'arrive jamais : l'entrée se joue au chargement.
 */
export function useEntreeObs(): number {
  const [passages, setPassages] = useState(0);
  useEffect(() => {
    const surActif = (e: Event) => {
      if ((e as CustomEvent<{ active?: boolean }>).detail?.active) setPassages((n) => n + 1);
    };
    window.addEventListener("obsSourceActiveChanged", surActif);
    return () => window.removeEventListener("obsSourceActiveChanged", surActif);
  }, []);
  return passages;
}
