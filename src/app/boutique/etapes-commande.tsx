import { Check } from "lucide-react";
import type { EtapeCommande } from "@/lib/boutique";

// Partagé par la page de remerciement et la page de suivi : les deux disent la même
// chose au même client, elles ne doivent pas diverger.
export function EtapesCommande({ etapes }: { etapes: EtapeCommande[] }) {
  return (
    <ol className="mt-4">
      {etapes.map((e, k) => (
        <li key={e.titre} className="relative flex gap-4 pb-6 last:pb-0">
          {k < etapes.length - 1 && (
            <span aria-hidden="true" className={`absolute left-[13px] top-8 bottom-1 w-px ${e.etat === "fait" ? "bg-arcane" : "bg-hairline"}`} />
          )}
          <span
            aria-hidden="true"
            className={`relative flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
              e.etat === "fait"
                ? "bg-arcane text-canvas"
                : e.etat === "en_cours"
                  ? "border-2 border-arcane bg-canvas text-arcane"
                  : "border border-hairline-field bg-canvas text-ink-muted"
            }`}
          >
            {e.etat === "fait" ? <Check className="size-4" strokeWidth={3} /> : k + 1}
          </span>
          <div className="pt-0.5">
            <p className={`font-semibold ${e.etat === "a_venir" ? "text-ink-muted" : "text-ink"}`}>
              {e.titre}
              {e.etat === "en_cours" && <span className="ml-2 text-xs font-medium text-arcane">En cours</span>}
              <span className="sr-only">{e.etat === "fait" ? " : fait" : e.etat === "a_venir" ? " : à venir" : ""}</span>
            </p>
            <p className="mt-1 text-sm leading-relaxed text-ink-secondary">{e.detail}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
