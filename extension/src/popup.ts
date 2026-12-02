import { appelSite, csv, lireLignes, viderLignes } from "./commun";

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const message = (t: string) => ($("message").textContent = t);

interface Bilan { nouveaux: number; misAJour: number; inchanges: number; sansCarte: string[]; refus: string[] }

async function compter() {
  const n = (await lireLignes()).length;
  $("compte").textContent = n ? `${n} ligne(s) lue(s) sur Cardmarket, prêtes à partir.` : "Aucune ligne : ouvre ton stock Riftbound sur Cardmarket et clique « Ajouter cette page ».";
}

function resume(b: Bilan, envoye: boolean): string {
  return [
    `${b.nouveaux} nouveau(x), ${b.misAJour} mis à jour, ${b.inchanges} inchangé(s)${envoye ? " : enregistré sur le site." : "."}`,
    b.sansCarte.length ? `${b.sansCarte.length} sans carte reconnue : ${b.sansCarte.slice(0, 4).join(", ")}` : "",
    b.refus.length ? `${b.refus.length} refusée(s) : ${b.refus.slice(0, 3).join(" ; ")}` : "",
  ].filter(Boolean).join("\n");
}

async function importer(apercu: boolean) {
  const lignes = await lireLignes();
  if (!lignes.length) return message("Rien à envoyer.");
  message("…");
  const r = await appelSite<Bilan>("POST", `/api/ext/stock/import${apercu ? "?apercu=1" : ""}`, { lignes });
  if (!r.ok) return message(r.erreur);
  message(resume(r.data, !apercu));
  if (!apercu) {
    await viderLignes();
    compter();
  }
}

$("apercu").addEventListener("click", () => importer(true));
$("envoyer").addEventListener("click", () => importer(false));

$("csv").addEventListener("click", async () => {
  const lignes = await lireLignes();
  const contenu = csv([
    ["idProduct", "idArticle", "nom", "extension", "numero", "langue", "etat", "foil", "signe", "prix", "quantite"],
    ...lignes.map((l) => [l.idProduct, l.idArticle, l.nom, l.extension, l.numero, l.langue, l.etat, l.foil ? "oui" : "", l.signe ? "oui" : "", (l.prix / 100).toFixed(2), l.quantite]),
  ]);
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(["﻿" + contenu], { type: "text/csv;charset=utf-8" }));
  a.download = `stock-cardmarket-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
});

$("vider").addEventListener("click", async () => {
  if (!confirm("Oublier les lignes lues ?")) return;
  await viderLignes();
  compter();
  message("Vidé.");
});

$("charger-retraits").addEventListener("click", async () => {
  const r = await appelSite<{ articles: { id: string; title: string; cardmarketUrl: string | null; quantity: number; channel: string }[] }>("GET", "/api/ext/stock/a-retirer");
  const liste = $("retraits");
  liste.textContent = "";
  if (!r.ok) return message(r.erreur);
  if (!r.data.articles.length) return (liste.innerHTML = "<li>Rien à retirer.</li>");
  for (const a of r.data.articles) {
    const li = document.createElement("li");
    const lien = document.createElement(a.cardmarketUrl ? "a" : "span");
    lien.textContent = a.title;
    if (a.cardmarketUrl) Object.assign(lien, { href: a.cardmarketUrl, target: "_blank" });
    const fait = document.createElement("button");
    fait.textContent = "Retiré";
    fait.addEventListener("click", async () => {
      const ok = await appelSite("POST", "/api/ext/stock/a-retirer", { ids: [a.id] });
      if (ok.ok) li.remove();
      else message(ok.erreur);
    });
    li.append(lien, ` (${a.quantity <= 0 ? "stock à zéro" : `canal ${a.channel}`}) `, fait);
    liste.appendChild(li);
  }
});

compter();
