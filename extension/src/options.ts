import { appelSite, lireReglages } from "./commun";

const site = document.getElementById("site") as HTMLInputElement;
const jeton = document.getElementById("jeton") as HTMLInputElement;
const etat = document.getElementById("etat")!;

lireReglages().then((r) => {
  site.value = r.site;
  jeton.value = r.jeton;
});

document.getElementById("enregistrer")!.addEventListener("click", async () => {
  await chrome.storage.local.set({ site: site.value.trim().replace(/\/+$/, ""), jeton: jeton.value.trim() });
  etat.textContent = "Test…";
  const r = await appelSite<{ ok: boolean }>("GET", "/api/ext/moi");
  etat.textContent = r.ok ? "Enregistré : le site accepte ce jeton." : `Enregistré, mais le site refuse : ${r.erreur}`;
});
