/**
 * La carte des points relais de Boxtal. Elle demande un jeton, fabriqué ici avec la clé
 * d'accès et la clé secrète d'une application « Composant carte » du compte Boxtal :
 * la clé secrète ne quitte jamais le serveur. Sans les deux variables, la boutique ne
 * propose aucun mode en point relais.
 * Appel : POST https://api.boxtal.com/iam/account-app/token, authentification basique
 * (spécification Open API « Composant carte » 1.0.0, developer.boxtal.com, 5 décembre 2026).
 */

const URL_JETON = "https://api.boxtal.com/iam/account-app/token";

export function boxtalActif(env: Record<string, string | undefined> = process.env): boolean {
  return !!env.BOXTAL_ACCESS_KEY && !!env.BOXTAL_SECRET_KEY;
}

let enCache: { jeton: string; expire: number } | null = null;

/** Le jeton de la carte, gardé jusqu'à une minute avant son expiration. */
export async function jetonCarte(maintenant = Date.now()): Promise<string> {
  if (enCache && enCache.expire > maintenant) return enCache.jeton;
  const cle = process.env.BOXTAL_ACCESS_KEY;
  const secret = process.env.BOXTAL_SECRET_KEY;
  if (!cle || !secret) throw new Error("BOXTAL_ACCESS_KEY et BOXTAL_SECRET_KEY sont requises pour la carte des points relais");
  const r = await fetch(URL_JETON, {
    method: "POST",
    headers: { Authorization: `Basic ${Buffer.from(`${cle}:${secret}`).toString("base64")}` },
    signal: AbortSignal.timeout(10_000),
  });
  if (!r.ok) throw new Error(`Boxtal refuse le jeton (${r.status})`);
  const d = (await r.json().catch(() => null)) as { accessToken?: unknown; expiresIn?: unknown } | null;
  if (typeof d?.accessToken !== "string" || typeof d.expiresIn !== "number") throw new Error("Réponse de Boxtal illisible");
  enCache = { jeton: d.accessToken, expire: maintenant + Math.max(0, d.expiresIn - 60) * 1000 };
  return d.accessToken;
}
