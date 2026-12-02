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
      if (!r.ok) return repondre({ ok: false, erreur: data?.error ?? `Erreur ${r.status}` });
      if (data === null || typeof data !== "object") return repondre({ ok: false, erreur: "Réponse illisible du site" });
      repondre({ ok: true, data });
    } catch {
      repondre({ ok: false, erreur: "Le site ne répond pas" });
    }
  })();
  return true;
});
