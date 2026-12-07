import Image from "next/image";
import Link from "@/components/lien";
import { EntetePage } from "@/components/entete-page";
import { cadrageBanniere, getBannerUrl } from "@/lib/banners";
import type { Metadata } from "next";
import { metaTraduite, tr } from "@/lib/i18n-server";

const metadata: Metadata = {
  title: "Guides Riftbound - Débuter, deckbuilding, méta et règles",
  description: "Tous les guides Riftbound en français : règles pour débuter, deckbuilding, les 6 domaines, méta et tier list, glossaire et comment jouer en ligne.",
  alternates: { canonical: "/guides" },
};

const guides = [
  { href: "/guides/debuter", title: "Guide du débutant", description: "Règles complètes : composition de deck, phases de tour, ressources, conditions de victoire et mots-clés." },
  { href: "/guides/deckbuilding", title: "Guide de deckbuilding", description: "Construisez un deck compétitif : courbe d'énergie, ratio de cartes, synergies de domaines, mulligan." },
  { href: "/guides/domaines", title: "Les 6 Domaines", description: "Furie, Calme, Esprit, Corps, Chaos, Ordre : philosophies, forces et légendes associées à chaque domaine." },
  { href: "/guides/glossaire", title: "Glossaire", description: "Tous les termes du jeu expliqués en français : mots-clés, mécaniques, jargon TCG." },
  { href: "/guides/apres-ban", title: "Après le ban", description: "Ce que le dernier ban retire à chaque Légende, et les listes qui gagnent sans ces cartes." },
  { href: "/guides/decks-pas-chers", title: "Decks pas chers", description: "La liste la moins chère de chaque Légende parmi celles qui finissent dans les 16 premiers d’un tournoi." },
  { href: "/guides/decks-de-depart", title: "Decks de départ", description: "Ce que contient chaque deck préconstruit, et les cartes à acheter pour l’emmener en tournoi." },
  { href: "/guides/ban-list", title: "Ban list", description: "Toutes les cartes et les champs de bataille interdits en tournoi, avec leur date." },
  { href: "/guides/jouer-en-ligne", title: "Jouer en ligne", description: "Comment jouer à Riftbound gratuitement en ligne avec TCG Arena et RiftAtlas. Guide pas-à-pas." },
];

const DEBUT = guides[0];
// Même découpage que la maquette : « Construire et jouer », puis « Suivre le méta ».
const JOUER = [guides[1], guides[2], guides[3], guides[6], guides[8]];
const META = [guides[4], guides[5], guides[7]];
// Étiquette au-dessus du titre, comme la maquette : le sujet du guide.
const SUJET: Record<string, string> = { "/guides/apres-ban": "Méta", "/guides/decks-pas-chers": "Méta", "/guides/ban-list": "Règles" };

function CarteGuide({ guide, t }: { guide: (typeof guides)[number]; t: (s: string) => string }) {
  return (
    <Link href={guide.href} className="block border border-transparent bg-surface p-6 transition-colors duration-150 hover:border-arcane/50 group">
      {SUJET[guide.href] && <p className="mb-1.5 text-xs font-bold text-corail">{t(SUJET[guide.href])}</p>}
      <h3 className="text-[22px] font-extrabold leading-tight group-hover:text-arcane">{t(guide.title)}</h3>
      <p className="mt-2 text-[14.5px] text-ink-secondary">{t(guide.description)}</p>
    </Link>
  );
}

export default async function GuidesPage() {
  const t = await tr();
  const art = getBannerUrl("Lillia");
  return (
    <div className="mx-auto max-w-7xl px-4 pb-8 sm:px-6">
      <EntetePage fil={[{ name: "Guides", href: "/guides" }]} titre={t("Guides")} chapo={t("Tout ce qu’il faut pour débuter et progresser au TCG Riftbound.")} />
      <Link href={DEBUT.href} className="group relative mt-9 grid min-h-[300px] overflow-hidden bg-surface outline outline-1 outline-hairline hover:outline-2 hover:outline-arcane md:grid-cols-2">
        <div className="relative z-10 flex flex-col justify-center gap-3 p-6 sm:p-9">
          <small className="text-[13px] font-bold text-arcane">{t("Commencer ici")}</small>
          <h2 className="text-3xl font-extrabold leading-none tracking-[-0.02em] sm:text-[40px]">{t(DEBUT.title)}</h2>
          <p className="max-w-[44ch] text-ink-secondary">{t(DEBUT.description)}</p>
          <span className="bouton mt-2 self-start">{t("Lire le guide")}</span>
        </div>
        <div className="relative order-first h-56 overflow-hidden md:order-none md:h-auto">
          {art && <Image src={art} alt="" fill sizes="(max-width: 768px) 100vw, 50vw" style={{ objectPosition: cadrageBanniere("Lillia") }} className="object-cover transition-[filter] duration-200 group-hover:brightness-110" />}
          {/* Seul dégradé permis : le voile qui fond l'illustration dans le panneau. */}
          <div className="absolute inset-0 bg-gradient-to-r from-surface to-transparent to-40% max-md:hidden" />
        </div>
      </Link>
      <section className="mt-14">
        <h2 className="mb-4 text-[26px] font-extrabold leading-none tracking-[-0.02em]">{t("Construire et jouer")}</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{JOUER.map((g) => <CarteGuide key={g.href} guide={g} t={t} />)}</div>
      </section>
      <section className="mt-14">
        <h2 className="mb-4 text-[26px] font-extrabold leading-none tracking-[-0.02em]">{t("Suivre le méta")}</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{META.map((g) => <CarteGuide key={g.href} guide={g} t={t} />)}</div>
      </section>
    </div>
  );
}

export const generateMetadata = () => metaTraduite(metadata);
