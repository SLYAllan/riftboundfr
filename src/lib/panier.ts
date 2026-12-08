"use client";

import type { LignePanier } from "@/lib/boutique";
import { consentement } from "@/lib/suivi-clics";

/**
 * Le panier vit dans le navigateur. Il ne garde que des identifiants et des
 * quantités : le prix et le stock sont relus en base à chaque affichage et au
 * paiement, jamais repris d'ici.
 */
const CLE = "boutique-panier";
const EVENEMENT = "boutique-panier";

export function lirePanier(): LignePanier[] {
  try {
    const brut = JSON.parse(localStorage.getItem(CLE) ?? "[]");
    return Array.isArray(brut)
      ? brut.filter((l) => typeof l?.listingId === "string" && Number.isInteger(l?.quantity) && l.quantity > 0)
      : [];
  } catch {
    return [];
  }
}

// Le code promo reste sur l'appareil d'une visite à l'autre, comme le panier. Le volet le
// lit aussi : sans lui, il annonçait la livraison offerte sur le sous-total brut, et
// Stripe faisait payer le port une fois le code déduit.
const CLE_CODE = "boutique-code";

export function codeEnregistre(): string {
  return typeof localStorage === "undefined" ? "" : localStorage.getItem(CLE_CODE) ?? "";
}

export function enregistrerCode(code: string | null): void {
  if (code) localStorage.setItem(CLE_CODE, code);
  else localStorage.removeItem(CLE_CODE);
}

export function ecrirePanier(lignes: LignePanier[]): void {
  localStorage.setItem(CLE, JSON.stringify(lignes.filter((l) => l.quantity > 0)));
  window.dispatchEvent(new Event(EVENEMENT));
  envoyerPanierSuivi(lignes);
}

// Le panier part aussi au serveur, pour l'onglet « Paniers » de l'admin (demande d'Allan,
// 8 décembre 2026), si le visiteur l'a accepté dans le bandeau. Sous un numéro tiré au
// hasard, jamais un nom ; un panier vidé (au paiement aussi) est effacé là-bas.
const CLE_SUIVI = "boutique-panier-suivi";
let minuteur: ReturnType<typeof setTimeout> | undefined;

function poster(id: string, lignes: LignePanier[]): void {
  fetch("/api/boutique/panier/suivi", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ id, lignes }),
    keepalive: true,
  })
    // Rien à montrer au visiteur : son panier marche sans ça. La console garde la trace.
    .then((r) => { if (!r.ok) console.warn(`[panier] suivi refusé : ${r.status}`); })
    .catch((e) => console.warn("[panier] suivi impossible :", e));
}

export function envoyerPanierSuivi(lignes: LignePanier[]): void {
  if (consentement() !== true) return;
  const pleines = lignes.filter((l) => l.quantity > 0);
  // Vidé ou payé : effacé, et le prochain panier prendra un autre numéro, sans lien avec celui-ci.
  if (pleines.length === 0) return oublierPanierSuivi();
  let id = localStorage.getItem(CLE_SUIVI);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(CLE_SUIVI, id);
  }
  const fixe = id;
  // Un envoi par rafale de clics sur la quantité, pas un par clic.
  clearTimeout(minuteur);
  minuteur = setTimeout(() => poster(fixe, pleines), 1000);
}

/** Le visiteur refuse : son panier est effacé du serveur, et son numéro oublié. */
export function oublierPanierSuivi(): void {
  const id = localStorage.getItem(CLE_SUIVI);
  if (!id) return;
  clearTimeout(minuteur);
  poster(id, []);
  localStorage.removeItem(CLE_SUIVI);
}

export function ajouterAuPanier(listingId: string, quantite = 1): void {
  const lignes = lirePanier();
  const l = lignes.find((x) => x.listingId === listingId);
  if (l) l.quantity += quantite;
  else lignes.push({ listingId, quantity: quantite });
  ecrirePanier(lignes);
}

export function ecouterPanier(rappel: () => void): () => void {
  window.addEventListener(EVENEMENT, rappel);
  window.addEventListener("storage", rappel);
  return () => {
    window.removeEventListener(EVENEMENT, rappel);
    window.removeEventListener("storage", rappel);
  };
}
