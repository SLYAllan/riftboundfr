"use client";

import { useEffect } from "react";
import { ecrirePanier } from "@/lib/panier";

/** Le panier se vide une fois la commande retrouvée, pas avant : un retour arrière le garderait sinon perdu. */
export function ViderPanier({ actif }: { actif: boolean }) {
  useEffect(() => {
    if (actif) ecrirePanier([]);
  }, [actif]);
  return null;
}
