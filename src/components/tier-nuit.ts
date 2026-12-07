/**
 * Les rangs S à D en Nuit : une seule teinte, l'aqua, qui pâlit du S au D. Les pages
 * tier list, méta, Légendes et « créer une tier list » les partagent. `TIER_BANNER`
 * (rouge, orange, jaune) ne reste qu'à l'accueil ; l'admin a suivi sa maquette le 7 décembre 2026.
 * `fond` porte une lettre sombre : le texte clair ne passerait pas sur l'aqua.
 */
export const TIER_NUIT: Record<string, { fond: string; lettre: string }> = {
  S: { fond: "bg-arcane text-canvas", lettre: "text-arcane" },
  A: { fond: "bg-[#c9eaeb] text-canvas", lettre: "text-ink" },
  B: { fond: "bg-[#9fc6c9] text-canvas", lettre: "text-[#b9d6d8]" },
  C: { fond: "bg-[#7aa2a6] text-canvas", lettre: "text-[#8fb2b6]" },
  D: { fond: "bg-[#5b7f84] text-canvas", lettre: "text-[#6b8f94]" },
};
