import type { Metadata, Viewport } from "next";
import { sansVersionAnglaise } from "@/lib/sitemap";
import { Rubik, Plus_Jakarta_Sans } from "next/font/google";
import localFont from "next/font/local";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { boutiqueVisiblePourMoi } from "@/lib/boutique-acces";
import { Analytics, CookieBanner } from "@/components/analytics";
import { CollectionProvider } from "@/components/collection/collection-provider";

import { ServiceWorkerRegister } from "@/components/sw-register";
import { FournisseurLangue } from "@/components/i18n-provider";
import { traduire, PREFIXE_EN, type Langue } from "@/lib/i18n";
import { cheminCourant, langueCourante } from "@/lib/i18n-server";
import "./globals.css";

// Grift sur toutes les pages du site, tableau de bord de l'overlay et compagnon compris
// (choix d'Allan, 5 et 6 décembre 2026). Rubik et Jakarta ne servent plus qu'aux écrans
// diffusés dans OBS (`/overlay/<jeton>`), qui passent à l'antenne et ne changent pas :
// sans préchargement, une page du site ne les télécharge plus.
const grift = localFont({
  src: [
    { path: "./fonts/grift/Grift-Regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/grift/Grift-Italic.woff2", weight: "400", style: "italic" },
    { path: "./fonts/grift/Grift-Medium.woff2", weight: "500", style: "normal" },
    { path: "./fonts/grift/Grift-SemiBold.woff2", weight: "600", style: "normal" },
    { path: "./fonts/grift/Grift-Bold.woff2", weight: "700", style: "normal" },
    { path: "./fonts/grift/Grift-ExtraBold.woff2", weight: "800", style: "normal" },
    { path: "./fonts/grift/Grift-Black.woff2", weight: "900", style: "normal" },
  ],
  variable: "--font-grift",
  display: "swap",
});

const rubik = Rubik({
  subsets: ["latin"],
  weight: ["400", "700", "900"],
  variable: "--font-rubik",
  preload: false,
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  preload: false,
});

const metadataFR: Metadata = {
  title: {
    default: "Riftbound France - Decks, cartes et guides du TCG en français",
    template: "%s | Riftbound France",
  },
  description:
    // "tier list" retiré du titre et rétrogradé ici : la page /tier-list vise cette
    // requête et l'accueil la lui prenait (position 4, 109 impressions captées par l'accueil).
    "Decklists de tournois, cartes, guides et résultats Riftbound en français.",
  // Fallback sur l'apex PROD (pas localhost) : si NEXT_PUBLIC_SITE_URL manque au build,
  // les og:image/canonical pointent quand même vers la prod, jamais vers localhost.
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://riftboundfrance.fr"),
  keywords: ["Riftbound", "TCG", "cartes", "decks", "tier list", "guides", "tournois", "France", "français"],
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: "Riftbound France",
    title: "Riftbound France - Decks, cartes et guides du TCG en français",
    description: "Decklists de tournois, cartes, guides et résultats Riftbound en français.",
    images: ["/img/og-default.png"],
  },
  twitter: {
    card: "summary_large_image",
    site: "@FRRiftbound",
    title: "Riftbound France",
    description: "Decklists, cartes et guides Riftbound en français.",
    images: ["/img/og-default.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Riftbound France",
  },
};

// Seul ce qui change d'une langue à l'autre est réécrit : le reste (metadataBase,
// robots, twitter, icônes) est commun aux deux versions.
export async function generateMetadata(): Promise<Metadata> {
  if ((await langueCourante()) === "fr") return metadataFR;
  return {
    ...metadataFR,
    title: {
      default: "Riftbound France - Decks, cards and guides for the TCG",
      template: "%s | Riftbound France",
    },
    description:
      "Riftbound in French and English: tournament decklists, card database, tier list, beginner guides and competitive results.",
    keywords: ["Riftbound", "TCG", "cards", "decks", "tier list", "guides", "tournaments", "France"],
    openGraph: {
      ...metadataFR.openGraph,
      locale: "en_GB",
      title: "Riftbound France - Decks, cards and guides for the TCG",
      description: "Tournament decklists, card database, guides and results for Riftbound.",
    },
    twitter: {
      ...metadataFR.twitter,
      description: "Decks, cards and guides for the Riftbound TCG.",
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#0b2227",
};

// @graph lie le WebSite et l'Organisation via @id. L'Organization (name + logo +
// sameAs) est le signal d'entité que Google utilise pour reconnaître la marque
// "Riftbound France" comme distincte du jeu Riftbound (Riot) → requête de marque.
const jsonLd = (langue: Langue) => ({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": "https://riftboundfrance.fr/#website",
      name: "Riftbound France",
      url: "https://riftboundfrance.fr",
      description: langue === "fr"
        ? "Base de cartes, tier lists, decks, guides et tournois pour le TCG Riftbound. Tout en français."
        : "Card database, tier lists, decks, guides and tournaments for the Riftbound TCG.",
      inLanguage: langue === "zh" ? "zh-Hant" : langue,
      publisher: { "@id": "https://riftboundfrance.fr/#organization" },
      potentialAction: {
        "@type": "SearchAction",
        target: `https://riftboundfrance.fr${langue === "fr" ? "" : `/${langue}`}/cartes?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@type": "Organization",
      "@id": "https://riftboundfrance.fr/#organization",
      name: "Riftbound France",
      alternateName: "RiftboundFrance",
      url: "https://riftboundfrance.fr",
      email: "contact@riftboundfrance.fr",
      description: langue === "fr"
        ? "Tier lists, decks de tournois, guides et cartes Riftbound en français."
        : "Riftbound tier lists, tournament decks, guides and cards in English.",
      logo: {
        "@type": "ImageObject",
        url: "https://riftboundfrance.fr/logorbfr.png",
        width: 224,
        height: 112,
      },
      sameAs: ["https://x.com/FRRiftbound"],
    },
  ],
});

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const langue = await langueCourante();
  const chemin = await cheminCourant();
  const boutique = await boutiqueVisiblePourMoi();
  // Les règles de lecture de globals.css (largeur des paragraphes, titres, prose)
  // visent les pages du site. L'overlay et le compagnon, gelés, sont rendus dans
  // le même <main> : sans ce repère, elles les auraient changés aussi.
  const gabarit = /^\/(overlay|compagnon)\/|^\/profil\/overlay/.test(chemin) ? "overlay" : "site";
  const site = process.env.NEXT_PUBLIC_SITE_URL || "https://riftboundfrance.fr";
  const cheminFr = chemin === "/" ? "" : chemin;

  return (
    // Le site ne touche pas <html> avant l'hydratation : un écart ici vient d'une
    // extension du navigateur (thème sombre, correcteur) qui pose ses attributs. Ne
    // couvre que les attributs de cette balise, pas ses enfants.
    <html lang={langue === "zh" ? "zh-Hant" : langue} className={`dark ${grift.variable} ${rubik.variable} ${jakarta.variable}`} suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(langue)) }}
        />
        <link rel="alternate" type="application/rss+xml" title="Riftbound France" href="/rss.xml" />
        {/* Déclaré ici plutôt que page par page : le middleware nous donne le
            chemin sans préfixe, ce qui couvre les 44 pages d'un coup. */}
        {!sansVersionAnglaise(chemin) && (
          <>
            <link rel="alternate" hrefLang="fr" href={`${site}${cheminFr}`} />
            <link rel="alternate" hrefLang="en" href={`${site}${PREFIXE_EN}${cheminFr}`} />
            <link rel="alternate" hrefLang="x-default" href={`${site}${cheminFr}`} />
          </>
        )}
        {/* Le chinois n'a de glyphes dans aucune des polices du site (Rubik, Jakarta,
            Arpona) : sans elle, chaque machine choisit la sienne et deux streams ne
            se ressemblent pas. Chargée UNIQUEMENT sur /zh — une page française ne
            paie rien. Google découpe le chinois par `unicode-range`, donc seules les
            tranches des idéogrammes réellement affichés sont téléchargées. */}
        {langue === "zh" && (
          <>
            <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
            <link
              rel="stylesheet"
              href="https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400..900&display=swap"
            />
          </>
        )}
        {/* Vérification de propriété du site pour Impact. Leur balise attend `value`
            et non `content` : elle est écrite telle qu'ils la donnent, sinon la
            vérification échoue. L'API Metadata de Next ne sait produire que
            `content`, d'où la balise en clair ici. */}
        <meta name="impact-site-verification" {...{ value: "593585bf-09ed-4e6d-a416-3c83a58c46d6" }} />
      </head>
      <body className="min-h-dvh flex flex-col" data-police={chemin.startsWith("/overlay/") ? undefined : "grift"} style={{ fontFamily: "var(--font-jakarta), sans-serif" }}>
        <a href="#contenu" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[300] focus:rounded-lg focus:bg-arcane focus:px-4 focus:py-2 focus:text-canvas">
          {traduire("Aller au contenu", langue)}
        </a>
        <Analytics />
        <ServiceWorkerRegister />
        <FournisseurLangue langue={langue}>
          <CollectionProvider>
            <Navbar chemin={chemin} boutique={boutique} />
            <main id="contenu" data-gabarit={gabarit} className="flex-1">{children}</main>
            {/* L'admin a sa barre latérale et pas de pied de page, comme sa maquette ; la barre du haut s'y cache déjà. */}
            {!chemin.startsWith("/admin") && <Footer boutique={boutique} />}
          </CollectionProvider>
          <CookieBanner />
        </FournisseurLangue>
      </body>
    </html>
  );
}
