"use client";

import { RotateCcw } from "lucide-react";
import { Bouton } from "@/components/bouton";
import { CLE_CONSENTEMENT } from "@/lib/suivi-clics";

/** Retirer son accord doit être aussi simple que le donner : sans choix enregistré, le bandeau revient. */
export function ChangerChoixCookies() {
  return (
    <Bouton
      variante="contour"
      icone={<RotateCcw />}
      onClick={() => {
        localStorage.removeItem(CLE_CONSENTEMENT);
        location.reload();
      }}
    >
      Changer mon choix
    </Bouton>
  );
}
