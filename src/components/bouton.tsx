import type { ButtonHTMLAttributes, ComponentProps, ReactNode } from "react";
import Lien from "@/components/lien";
import { cn } from "@/lib/utils";

/**
 * LE bouton principal du site, version « Nuit » (6 décembre 2026) : à plat, angles
 * droits, sans pastille. Il remplace l'« Arrow Fill Button » choisi le 23 septembre
 * 2026, dont la pastille et le calque de survol ne collaient plus aux pages Nuit. Le
 * style vit dans globals.css (`.bouton`), pour qu'un bouton plein ne se réécrive plus
 * classe par classe dans chaque page.
 *
 * `BoutonLien` pour aller quelque part, `Bouton` pour une action. Les bascules
 * (onglets, filtres, vues) ne passent pas par ici : ce sont des choix, pas des
 * actions, et une flèche y ferait croire qu'on change de page.
 */

const VARIANTES = {
  primaire: "",
  contour: "bouton-contour",
  neutre: "bouton-neutre",
  // Une seule couleur pour l'achat, partout : « Acheter cette carte » était or,
  // « Acheter ce deck » bleu (choix d'Allan du 12 novembre 2026, E7). Le corail l'a
  // remplacé avec la refonte « Nuit ».
  achat: "bouton-achat",
} as const;

export type VarianteBouton = keyof typeof VARIANTES;

interface Commun {
  variante?: VarianteBouton;
  /** Une icône d'action (copier, exporter), posée avant le libellé. Rien par défaut. */
  icone?: ReactNode;
  /** Mise en page seulement (largeur, marges) : le style appartient au bouton. */
  className?: string;
  children: ReactNode;
}

function Contenu({ children, icone }: { children: ReactNode; icone?: ReactNode }) {
  return (
    <>
      {icone && <span className="bouton-icone" aria-hidden="true">{icone}</span>}
      <span className="inline-flex items-center gap-2">{children}</span>
    </>
  );
}

export function BoutonLien({
  href,
  variante = "primaire",
  icone,
  className,
  children,
  ...reste
}: Commun & { href: string } & Omit<ComponentProps<typeof Lien>, "href" | "className" | "children">) {
  return (
    <Lien href={href} className={cn("bouton", VARIANTES[variante], className)} {...reste}>
      <Contenu icone={icone}>{children}</Contenu>
    </Lien>
  );
}

export function Bouton({
  variante = "primaire",
  icone,
  className,
  children,
  type = "button",
  ...reste
}: Commun & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children">) {
  return (
    <button type={type} className={cn("bouton", VARIANTES[variante], className)} {...reste}>
      <Contenu icone={icone}>{children}</Contenu>
    </button>
  );
}
