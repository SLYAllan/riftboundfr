"use client";

import { useEffect, useId, useState } from "react";
import { useRouter } from "next/navigation";
import { LIMITES_BANNIERE, VISUELS_BANNIERE, delaiExpedition, lireEuros, paysLivrable, type Banniere } from "@/lib/boutique";
import { BanniereVitrine } from "@/app/boutique/banniere";
import { BOUTON, BOUTON_FORT, CHAMP, ChampUnite, appel } from "../ui";

export interface ReglagesInitiaux {
  shopOpen: boolean;
  directSalesEnabled: boolean;
  preordersEnabled: boolean;
  showCardmarketItems: boolean;
  allowedCountries: string[];
  realPhotosThreshold: number;
  shippingDelay: string | null;
  banner: Banniere | null;
}

type Saisie = Omit<ReglagesInitiaux, "allowedCountries" | "realPhotosThreshold" | "shippingDelay" | "banner"> & {
  pays: string;
  seuilPhotos: string;
  delai: string;
  banniere: { image: string; titre: string; texte: string; lien: string; active: boolean } | null;
};

const versSaisie = (r: ReglagesInitiaux): Saisie => ({
  shopOpen: r.shopOpen,
  directSalesEnabled: r.directSalesEnabled,
  preordersEnabled: r.preordersEnabled,
  showCardmarketItems: r.showCardmarketItems,
  pays: r.allowedCountries.join(", "),
  seuilPhotos: (r.realPhotosThreshold / 100).toFixed(2).replace(".", ","),
  delai: r.shippingDelay ?? "",
  banniere: r.banner && { ...r.banner, texte: r.banner.texte ?? "" },
});

const lirePays = (texte: string) => texte.split(/[\s,;]+/).map((p) => p.trim().toUpperCase()).filter(Boolean);
const NOMS_PAYS = new Intl.DisplayNames(["fr"], { type: "region" });
// Le nom du pays sous le champ : « BL » au lieu de « BE » se voit avant d'enregistrer.
const nomPays = (code: string) => (paysLivrable(code) ? NOMS_PAYS.of(code) ?? null : null);

export function FormulaireReglages({ initial, banniereIllisible }: { initial: ReglagesInitiaux; banniereIllisible: boolean }) {
  const router = useRouter();
  const [depart, setDepart] = useState(() => versSaisie(initial));
  const [s, setS] = useState(depart);
  const [message, setMessage] = useState<{ texte: string; erreur: boolean } | null>(null);
  const [occupe, setOccupe] = useState(false);
  const modifie = JSON.stringify(s) !== JSON.stringify(depart);
  // Un changement efface le dernier message : sinon une erreur ou « enregistrés » restait
  // affiché pour un état qui n'est plus celui de l'écran.
  const maj = (p: Partial<Saisie>) => { setMessage(null); setS((x) => ({ ...x, ...p })); };

  // Ne couvre que la fermeture et le rechargement : un onglet de l'admin change de page sans
  // prévenir, d'où la barre du bas qui le dit en permanence.
  useEffect(() => {
    if (!modifie) return;
    const retenir = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", retenir);
    return () => window.removeEventListener("beforeunload", retenir);
  }, [modifie]);

  async function enregistrer() {
    const photos = lireEuros(s.seuilPhotos);
    if (photos == null) return setMessage({ texte: "Le seuil des photos réelles est illisible : écris par exemple 50,00.", erreur: true });
    setOccupe(true);
    const res = await appel("/api/admin/boutique/reglages", {
      method: "PATCH",
      body: JSON.stringify({
        shopOpen: s.shopOpen,
        directSalesEnabled: s.directSalesEnabled,
        preordersEnabled: s.preordersEnabled,
        showCardmarketItems: s.showCardmarketItems,
        allowedCountries: lirePays(s.pays),
        realPhotosThreshold: photos,
        shippingDelay: s.delai,
        // Envoyée seulement si elle a changé : une bannière illisible en base, montrée vide
        // ici, était effacée au premier enregistrement d'un autre réglage.
        ...(JSON.stringify(s.banniere) !== JSON.stringify(depart.banniere) && { banner: s.banniere }),
      }),
    });
    setOccupe(false);
    if (!res.ok) return setMessage({ texte: res.erreur, erreur: true });
    setDepart(s);
    setMessage({ texte: "Réglages enregistrés.", erreur: false });
    router.refresh();
  }

  const codes = lirePays(s.pays);
  return (
    <div className="max-w-5xl space-y-6">
      <Panneau titre="Ouverture">
        <Interrupteur
          actif={s.shopOpen}
          onChange={(v) => maj({ shopOpen: v })}
          label="Boutique ouverte au public"
          aide="Fermée, le public tombe sur une page introuvable. Toi, tu vois tout, avec un bandeau, et tu peux payer pour essayer."
        />
        {depart.shopOpen && !s.shopOpen && (
          <p className="rounded-lg border border-warning/60 px-3 py-2 text-sm text-ink">
            Après une première vente, ne la referme pas : le lien de rétractation doit rester 14 jours dans le pied de page.
          </p>
        )}
      </Panneau>

      <Panneau titre="Vente">
        <Interrupteur actif={s.directSalesEnabled} onChange={(v) => maj({ directSalesEnabled: v })} label="Vente directe" aide="Coupée, les articles renvoient vers CardNexus, ou affichent « Bientôt de retour »." />
        <Interrupteur actif={s.preordersEnabled} onChange={(v) => maj({ preordersEnabled: v })} label="Précommandes" aide="Coupées, le rayon Précommandes disparaît de la boutique." />
        <Interrupteur actif={s.showCardmarketItems} onChange={(v) => maj({ showCardmarketItems: v })} label="Articles Cardmarket visibles" aide="Avec un bouton « Voir sur Cardmarket »." />
      </Panneau>

      <Panneau titre="Fiches et expédition" aide={<>Tarifs, poids et livraison offerte : onglet <a href="/admin/boutique/livraison" className="text-arcane underline">Livraison</a>.</>}>
        <label className="flex flex-col gap-1 text-sm text-ink-muted">
          Pays livrés (codes à deux lettres)
          <input className={CHAMP} value={s.pays} onChange={(e) => maj({ pays: e.target.value })} placeholder="FR" />
        </label>
        <p className="-mt-2 text-sm" aria-live="polite">
          {codes.length === 0 ? (
            <span className="text-error">Au moins un pays.</span>
          ) : (
            codes.map((c, i) => {
              const nom = nomPays(c);
              return (
                <span key={`${c}-${i}`} className={nom ? "text-ink-secondary" : "text-error"}>
                  {i > 0 && ", "}{nom ?? `« ${c} » : code refusé par Stripe`}
                </span>
              );
            })
          )}
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-sm text-ink-muted">
            Délai d&apos;expédition affiché
            <input className={CHAMP} value={s.delai} onChange={(e) => maj({ delai: e.target.value })} placeholder={delaiExpedition(null)} />
            <span className="text-xs">Repris sur les fiches, la page Livraison et les CGV.</span>
          </label>
          <label className="flex flex-col gap-1 text-sm text-ink-muted">
            Photos réelles exigées au-delà de (€)
            <ChampUnite unite="€" inputMode="decimal" value={s.seuilPhotos} onChange={(e) => maj({ seuilPhotos: e.target.value })} />
            <span className="text-xs">Recto et verso de l&apos;exemplaire, pour le mettre en vente.</span>
          </label>
        </div>
      </Panneau>

      <ReglageBanniere banniere={s.banniere} illisible={banniereIllisible && !s.banniere} onChange={(banniere) => maj({ banniere })} />

      <div className="sticky bottom-0 z-10 -mx-4 flex flex-wrap items-center gap-3 border-t border-hairline bg-canvas/95 px-4 py-3 backdrop-blur">
        <button className={BOUTON_FORT} disabled={occupe || !modifie} onClick={enregistrer}>
          {occupe ? "Enregistrement…" : "Enregistrer les réglages"}
        </button>
        {modifie && (
          <button className={BOUTON} disabled={occupe} onClick={() => { setS(depart); setMessage(null); }}>
            Annuler les changements
          </button>
        )}
        {message?.erreur ? (
          <p role="alert" className="text-sm text-error">{message.texte}</p>
        ) : (
          <p role="status" className="text-sm text-ink-secondary">
            {message?.texte ?? (modifie ? "Modifications non enregistrées." : null)}
          </p>
        )}
      </div>
    </div>
  );
}

function Panneau({ titre, aide, children }: { titre: string; aide?: React.ReactNode; children: React.ReactNode }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="space-y-4 rounded-xl border border-hairline bg-surface p-5">
      <div className="space-y-1">
        <h2 id={id} className="text-lg font-bold text-ink">{titre}</h2>
        {aide && <p className="text-sm text-ink-muted">{aide}</p>}
      </div>
      {children}
    </section>
  );
}

function Interrupteur({ actif, onChange, label, aide }: { actif: boolean; onChange: (v: boolean) => void; label: string; aide: string }) {
  const id = useId();
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <p id={`${id}-l`} className="text-sm font-semibold text-ink">{label}</p>
        <p id={`${id}-a`} className="text-sm text-ink-muted">{aide}</p>
      </div>
      {/* Le bouton déborde de l'interrupteur : une cible de 44 px, pas de 24. */}
      <button
        type="button"
        role="switch"
        aria-checked={actif}
        aria-labelledby={`${id}-l`}
        aria-describedby={`${id}-a`}
        onClick={() => onChange(!actif)}
        className="-my-2.5 shrink-0 rounded-full p-2.5 focus-visible:outline-2 focus-visible:outline-arcane"
      >
        <span className={`relative block h-6 w-11 rounded-full transition-colors duration-150 ${actif ? "bg-arcane" : "bg-surface-overlay"}`}>
          <span className={`absolute left-0.5 top-0.5 size-5 rounded-full bg-ink shadow transition-transform duration-150 ${actif ? "translate-x-5" : ""}`} />
        </span>
      </button>
    </div>
  );
}

function ReglageBanniere({ banniere, illisible, onChange }: { banniere: Saisie["banniere"]; illisible: boolean; onChange: (b: Saisie["banniere"]) => void }) {
  const router = useRouter();
  const [erreur, setErreur] = useState<string | null>(null);
  const b = banniere;
  const maj = (p: Partial<NonNullable<Saisie["banniere"]>>) => b && onChange({ ...b, ...p });
  const choisir = (image: string) => {
    const visuel = VISUELS_BANNIERE.find((v) => v.image === image);
    // Un visuel fourni arrive avec son texte de départ ; une bannière déjà écrite garde le sien.
    if (b) return onChange({ ...b, image });
    onChange({ image, titre: visuel?.titre ?? "", texte: visuel?.texte ?? "", lien: visuel?.lien ?? "/boutique", active: true });
  };

  async function envoyer(fichier: File) {
    const donnees = new FormData();
    donnees.append("image", fichier);
    const r = await appel<{ url: string }>("/api/admin/boutique/images", { method: "POST", body: donnees });
    if (!r.ok) return setErreur(r.erreur);
    setErreur(null);
    choisir(r.data.url);
  }

  return (
    <Panneau
      titre="Bannière de la vitrine"
      aide={<>En tête de la boutique. Image en 2560 × 800, sans texte : pars du <a href="/img/boutique/gabarits/gabarit-banniere.psd" download className="text-arcane underline">gabarit Photoshop</a>, qui montre la zone du titre et le cadrage sur téléphone.</>}
    >
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {VISUELS_BANNIERE.map((v) => (
          <button
            key={v.image}
            type="button"
            aria-pressed={b?.image === v.image}
            onClick={() => choisir(v.image)}
            className={`overflow-hidden rounded-lg border-2 text-left text-xs text-ink-secondary ${b?.image === v.image ? "border-arcane" : "border-transparent hover:border-hairline-strong"}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={v.image} alt="" className="aspect-[16/5] w-full object-cover" />
            <span className="block px-2 py-1">{v.nom}</span>
          </button>
        ))}
        <label className={`${BOUTON} flex h-auto min-h-16 cursor-pointer items-center justify-center text-center text-xs`}>
          Envoyer une image
          <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => e.target.files?.[0] && envoyer(e.target.files[0])} />
        </label>
      </div>
      {erreur && <p role="alert" className="text-sm text-error">{erreur}</p>}

      {illisible && (
        <div role="alert" className="flex flex-wrap items-center gap-3 rounded-lg border border-warning/60 px-3 py-2 text-sm text-ink">
          <span>La bannière enregistrée est illisible (image d&apos;un autre site, lien externe ou titre trop long) : la vitrine ne la montre pas. Choisis un visuel pour la remplacer, ou efface-la.</span>
          <button
            className={BOUTON}
            onClick={async () => {
              const r = await appel("/api/admin/boutique/reglages", { method: "PATCH", body: JSON.stringify({ banner: null }) });
              if (!r.ok) return setErreur(r.erreur);
              router.refresh();
            }}
          >
            Effacer la bannière illisible
          </button>
        </div>
      )}
      {!b ? (
        !illisible && <p className="text-sm text-ink-muted">Aucune bannière : choisis un visuel ou envoie le tien.</p>
      ) : (
        <>
          <Interrupteur actif={b.active} onChange={(active) => maj({ active })} label="Affichée sur la vitrine" aide="Coupée, elle reste enregistrée ici, prête à resservir." />
          <label className="flex flex-col gap-1 text-sm text-ink-muted">
            <span className="flex justify-between">Titre <Compteur n={b.titre.trim().length} max={LIMITES_BANNIERE.titre} /></span>
            <input className={CHAMP} value={b.titre} onChange={(e) => maj({ titre: e.target.value })} />
          </label>
          <label className="flex flex-col gap-1 text-sm text-ink-muted">
            <span className="flex justify-between">Texte (facultatif) <Compteur n={b.texte.trim().length} max={LIMITES_BANNIERE.texte} /></span>
            <input className={CHAMP} value={b.texte} onChange={(e) => maj({ texte: e.target.value })} />
          </label>
          <label className="flex flex-col gap-1 text-sm text-ink-muted">
            Lien (une page du site)
            <input className={CHAMP} value={b.lien} onChange={(e) => maj({ lien: e.target.value })} placeholder="/boutique/precommandes" />
          </label>
          <div className="space-y-1">
            <p className="text-sm text-ink-muted">Aperçu</p>
            {/* inert : un clic sur l'aperçu quitterait la page sans enregistrer. */}
            <div inert className="max-w-full">
              <BanniereVitrine b={{ ...b, titre: b.titre.trim() || "Titre", texte: b.texte.trim() || null }} />
            </div>
          </div>
          <button className={BOUTON} onClick={() => onChange(null)}>Retirer la bannière</button>
        </>
      )}
    </Panneau>
  );
}

function Compteur({ n, max }: { n: number; max: number }) {
  return <span className={`tabular-nums ${n > max ? "text-error" : "text-ink-muted"}`}>{n}/{max}</span>;
}
