import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/breadcrumbs";
import Link from "@/components/lien";
import { metaTraduite } from "@/lib/i18n-server";
import { safeQuery } from "@/lib/prisma";
import { reglages } from "@/lib/boutique-serveur";
import { delaiExpedition, formatEuros, lireTarifs, phraseRelais } from "@/lib/boutique";
import { boxtalActif } from "@/lib/boxtal";
import { vendeurObligatoire } from "@/lib/vendeur";
import { exigerBoutique } from "@/lib/boutique-acces";

const metadata: Metadata = {
  title: { absolute: "Livraison - Boutique Riftbound France" },
  description: "Modes de livraison, tarifs, délais et colis perdu à la boutique UwUTCG sur Riftbound France.",
  alternates: { canonical: "/livraison" },
};
export const generateMetadata = () => metaTraduite(metadata);

const POUR = { SINGLE: "Cartes à l'unité", SEALED: "Scellé", ALL: "Toutes les commandes" } as const;
const h2 = "mt-8 text-xl font-bold text-ink";
const p = "mt-3 text-ink-secondary leading-relaxed";
const ul = "mt-3 list-disc space-y-2 pl-5 text-ink-secondary leading-relaxed";
const lien = "text-arcane underline";

export default async function Livraison() {
  await exigerBoutique();
  const v = vendeurObligatoire();
  // Les tarifs affichés sont ceux que Stripe proposera : la même ligne de réglages.
  const r = await safeQuery(() => reglages(), null, "réglages boutique");
  const tarifs = r ? lireTarifs(r.shippingRates).tarifs : [];
  const delai = delaiExpedition(r?.shippingDelay);
  const horsFrance = r?.allowedCountries.some((pays) => pays !== "FR");
  const mail = <a href={`mailto:${v.email}`} className={lien}>{v.email}</a>;
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <Breadcrumbs items={[{ name: "Livraison", href: "/livraison" }]} />
      <h1 className="mt-4 text-[clamp(40px,5vw,64px)] font-black leading-[0.95] tracking-[-0.02em] text-ink">Livraison</h1>
      <p className={p}>
        Les colis partent par La Poste, en Lettre suivie ou en Colissimo{phraseRelais(tarifs, boxtalActif())}. Les modes proposés pour ta commande s’affichent
        au moment de payer.
      </p>

      <h2 className={h2}>Tarifs</h2>
      {tarifs.length === 0 ? (
        <p className={p}>Les tarifs ne sont pas encore publiés.</p>
      ) : (
        <>
          <ul className="mt-3 divide-y divide-hairline rounded-xl border border-hairline bg-surface">
            {tarifs.map((t) => (
              <li key={t.id} className="px-4 py-3 text-sm">
                <div className="flex justify-between gap-4">
                  <span className="text-ink">{t.label} <span className="text-ink-muted">({POUR[t.pour]})</span></span>
                  <span className="tabular-nums text-ink">
                    {t.tranches.length ? `${formatEuros(t.tranches[0].amount)} à ${formatEuros(t.tranches[t.tranches.length - 1].amount)}` : formatEuros(t.amount)}
                  </span>
                </div>
                {t.tranches.length > 0 && (
                  <dl className="mt-2 grid grid-cols-2 gap-x-6 gap-y-1 text-ink-secondary sm:grid-cols-3">
                    {t.tranches.map((x) => (
                      <div key={x.jusqua} className="flex justify-between gap-2">
                        <dt>jusqu’à {x.jusqua >= 1000 ? `${x.jusqua / 1000} kg` : `${x.jusqua} g`}</dt>
                        <dd className="tabular-nums text-ink">{formatEuros(x.amount)}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </li>
            ))}
          </ul>
          {tarifs.some((t) => t.tranches.length) && (
            <p className="mt-3 text-sm text-ink-muted">Le prix suit le poids du colis, emballage compris. Le montant exact s’affiche au moment de payer.</p>
          )}
          {r?.freeShippingThreshold != null && (
            <p className="mt-2 text-sm text-ink">Livraison offerte dès {formatEuros(r.freeShippingThreshold)} d’achat.</p>
          )}
        </>
      )}
      {r && <p className="mt-3 text-sm text-ink-muted">Pays desservis : {r.allowedCountries.join(", ")}.</p>}

      <h2 className={h2}>Délais</h2>
      <p className={p}>
        Ta commande est expédiée {delai} après le paiement. Une précommande est expédiée {delai} après la réception du
        stock. S’ajoute ensuite le temps de La Poste :
      </p>
      <ul className={ul}>
        <li>Lettre suivie : environ 3 jours ouvrables en France métropolitaine.</li>
        <li>Colissimo : environ 2 jours ouvrables (48 heures) en France métropolitaine.</li>
        {phraseRelais(tarifs, boxtalActif()) && <li>Point relais : le délai du transporteur.</li>}
        {horsFrance && <li>Hors de France métropolitaine, c’est plus long : La Poste annonce 3 à 15 jours ouvrables pour un Colissimo à l’international, hors passage en douane.</li>}
      </ul>
      <p className={p}>
        Ce sont les délais indicatifs de La Poste, sans garantie de sa part. Si ta commande ne part pas à temps, tes droits
        sont à la section 7 des <Link href="/cgv" className={lien}>conditions de vente</Link>.
      </p>

      <h2 className={h2}>Suivi</h2>
      <p className={p}>
        Tu reçois le numéro de suivi par mail quand le colis part. Il fait foi de l’expédition. La page{" "}
        <Link href="/boutique/commande" className={lien}>Suivre une commande</Link> montre où en est ta commande.
      </p>

      <h2 className={h2}>Emballage</h2>
      <p className={p}>Les cartes partent sous sleeve et toploader, dans une enveloppe rigide ; le scellé part en colis protégé.</p>

      <h2 className={h2}>À la réception</h2>
      <ul className={ul}>
        <li>Regarde l’état du colis avant de l’ouvrir. S’il est abîmé ou ouvert et qu’on te fait signer, écris des réserves précises.</li>
        <li>Vérifie le film ou le scellé avant d’ouvrir un produit : un produit scellé ouvert n’est pas remboursé.</li>
        <li>En cas de problème, écris à {mail} dans les 48 heures avec des photos du colis, de l’étiquette et du contenu. Sans photos, nous ne pouvons rien constater.</li>
      </ul>

      <h2 className={h2}>Colis perdu ou abîmé</h2>
      <p className={p}>
        Le colis voyage aux risques du vendeur jusqu’à ce que tu l’aies entre les mains. Chaque commande est photographiée
        avant de partir.
      </p>
      <p className={p}>
        <strong>Article abîmé :</strong> envoie-nous tes photos, puis renvoie-nous l’article, à nos frais. Nous le
        remplaçons s’il est encore disponible, ou te remboursons frais de port compris, une fois l’article revenu et
        vérifié.
      </p>
      <p className={p}>
        <strong>Colis perdu :</strong> si le suivi n’avance plus, ou annonce une livraison que tu n’as pas reçue,
        écris-nous. Nous ouvrons une enquête auprès de La Poste, et nous renvoyons l’article ou te remboursons quand elle
        conclut que le colis ne t’a pas été remis.
      </p>
    </div>
  );
}
