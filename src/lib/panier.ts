"use client";

import type { LignePanier } from "@/lib/boutique";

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
