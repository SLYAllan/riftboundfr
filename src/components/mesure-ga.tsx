"use client";

import { useEffect } from "react";
import { envoyerGa } from "@/lib/mesure-boutique";

/**
 * Un événement GA4 lancé à l'affichage d'une page serveur (liste de produits, fiche) : une
 * page serveur ne peut pas appeler gtag. `cle` change avec le contenu (filtre, page) pour
 * relancer l'événement quand la liste change sans recharger la page.
 */
export function MesureGa({ nom, params, cle }: { nom: string; params: Record<string, unknown>; cle: string }) {
  useEffect(() => {
    envoyerGa(nom, params);
    // `params` est recréé à chaque rendu serveur : `cle` dit quand il a vraiment changé.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nom, cle]);
  return null;
}
