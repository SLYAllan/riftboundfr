import { lireReglages } from "./commun";

/**
 * Le service worker ne fait qu'une chose : relayer les appels au site avec le jeton.
 * Il ne touche jamais à Cardmarket (aucune requête, aucune navigation en arrière-plan).
 */
chrome.runtime.onMessage.addListener((message, _expediteur, repondre) => {
  if (message?.type !== "api") return false;
  (async () => {
    const { site, jeton } = await lireReglages();
    if (!jeton) return repondre({ ok: false, erreur: "Jeton absent : colle-le dans les options de l'extension." });
    if (!/^https:\/\/riftboundfrance\.fr$/.test(site.replace(/\/+$/, ""))) {
      return repondre({ ok: false, erreur: "Adresse du site refusée : seule https://riftboundfrance.fr est autorisée." });
    }
    try {
      const r = await fetch(`${site.replace(/\/+$/, "")}${message.chemin}`, {
        method: message.methode,
        headers: { Authorization: `Bearer ${jeton}`, ...(message.corps ? { "Content-Type": "application/json" } : {}) },
        body: message.corps ? JSON.stringify(message.corps) : undefined,
      });
      const data = await r.json().catch(() => null);
      // Le site joint ses raisons au refus (« Aucune ligne lisible » + une raison par
      // ligne) : sans elles, impossible de savoir quel sélecteur lit de travers.
      const raisons: string[] = Array.isArray(data?.refus) ? data.refus.slice(0, 5) : [];
      const total = Array.isArray(data?.refus) && data.refus.length > 5 ? `\n… ${data.refus.length} refus en tout` : "";
      if (!r.ok) return repondre({ ok: false, erreur: [data?.error ?? `Erreur ${r.status}`, ...raisons].join("\n") + total });
      if (data === null || typeof data !== "object") return repondre({ ok: false, erreur: "Réponse illisible du site" });
      repondre({ ok: true, data });
    } catch {
      repondre({ ok: false, erreur: "Le site ne répond pas" });
    }
  })();
  return true;
});
