"use client";

import Script from "next/script";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useT } from "@/components/i18n-provider";
import { Bouton } from "@/components/bouton";
import { Check, X } from "lucide-react";
import { CHEMINS_PRIVES, CLE_CONSENTEMENT, consentement, evenementClic, pagePrivee } from "@/lib/suivi-clics";
import { envoyerPanierSuivi, lirePanier, oublierPanierSuivi } from "@/lib/panier";
import { GA_ID } from "@/lib/ga-ecommerce";
import { memoriserSource, oublierSource } from "@/lib/mesure-boutique";

const getConsent = consentement;

export function Analytics() {
  const [consent, setConsent] = useState<boolean | null>(null);
  const chemin = usePathname();

  // Le drapeau officiel de gtag coupe tout envoi tant qu'on est sur une page de commande
  // (`pagePrivee`) ; le script d'init le pose avant le premier envoi, ceci le suit au fil
  // de la navigation. Les liens qui mènent à ces pages avec une clé sont des chargements
  // complets (mails, retour de Stripe, formulaire GET) : le script d'init les couvre.
  useEffect(() => {
    (window as unknown as Record<string, boolean>)[`ga-disable-${GA_ID}`] = pagePrivee(chemin);
  }, [chemin]);

  useEffect(() => {
    const consentTimer = setTimeout(() => {
      setConsent(getConsent());
      // D'où vient la visite, pour l'écrire sur la commande : seulement avec l'accord.
      memoriserSource();
    }, 0);
    return () => clearTimeout(consentTimer);
  }, []);

  // Un seul écouteur pour tout le site : les liens d'achat sont posés par des
  // pages serveur, qui ne peuvent pas porter un onClick. « Acheter ce deck » est
  // redevenu un vrai lien (le formulaire laissait un onglet vide sur iPhone) : le
  // clic suffit, plus besoin d'écouter `submit`.
  useEffect(() => {
    const envoyer = (href: string | null, suivi: string | null) => {
      const gtag = (window as typeof window & { gtag?: (...args: unknown[]) => void }).gtag;
      const evt = gtag && evenementClic(href, suivi, location.origin);
      if (evt) gtag("event", evt.nom, { ...evt.params, page_origine: location.pathname });
    };
    const surClic = (e: MouseEvent) => {
      const cible = e.target as Element | null;
      if (!cible?.closest) return;
      envoyer(
        cible.closest("a[href]")?.getAttribute("href") ?? null,
        cible.closest("[data-suivi]")?.getAttribute("data-suivi") ?? null,
      );
    };
    document.addEventListener("click", surClic, true);
    document.addEventListener("auxclick", surClic, true);
    return () => {
      document.removeEventListener("click", surClic, true);
      document.removeEventListener("auxclick", surClic, true);
    };
  }, []);

  if (!GA_ID || consent !== true) return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
        strategy="afterInteractive"
      />
      <Script id="ga-init" strategy="afterInteractive">
        {`window['ga-disable-${GA_ID}']=${CHEMINS_PRIVES}.test(location.pathname);window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${GA_ID}',{anonymize_ip:true});`}
      </Script>
    </>
  );
}

export function CookieBanner() {
  const t = useT();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const bannerTimer = setTimeout(() => {
      if (getConsent() === null) setVisible(true);
    }, 0);
    return () => clearTimeout(bannerTimer);
  }, []);

  if (!visible) return null;

  const accept = () => {
    localStorage.setItem(CLE_CONSENTEMENT, "accepted");
    setVisible(false);
    envoyerPanierSuivi(lirePanier());
    memoriserSource();
    if (GA_ID && typeof window !== "undefined") {
      const s = document.createElement("script");
      s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
      s.async = true;
      document.head.appendChild(s);
      const w = window as typeof window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };
      w.dataLayer = w.dataLayer || [];
      w.gtag = function (...args: unknown[]) { w.dataLayer!.push(args); };
      w.gtag("js", new Date());
      w.gtag("config", GA_ID, { anonymize_ip: true });
    }
  };

  const refuse = () => {
    localStorage.setItem(CLE_CONSENTEMENT, "refused");
    setVisible(false);
    oublierPanierSuivi();
    oublierSource();
  };

  return (
    // Une `section` nommée est un repère : hors repère, le bandeau sortait sur
    // 90 des 92 pages balayées par axe (règle « region »).
    <section data-chrome="cookies" aria-label={t("Cookies")} className="fixed bottom-0 inset-x-0 z-50 p-4">
      <div className="mx-auto max-w-2xl rounded-card border border-hairline bg-surface p-4 shadow-xl backdrop-blur-sm">
        <p className="text-sm text-ink-secondary">{t("Ce site utilise des cookies pour analyser le trafic, et garde le contenu de votre panier de la boutique, sans votre nom, pour savoir ce qui intéresse. Aucune donnée personnelle n’est partagée avec des tiers.")}</p>
        <div className="mt-3 flex items-center gap-3">
          <Bouton onClick={accept} icone={<Check />}>
            {t("Accepter")}
          </Bouton>
          <Bouton onClick={refuse} variante="neutre" icone={<X />}>
            {t("Refuser")}
          </Bouton>
        </div>
      </div>
    </section>
  );
}
