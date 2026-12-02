import { TiroirPanier } from "./boutons";

// Le tiroir vit ici : chaque ajout, sur n'importe quelle page de la boutique, l'ouvre.
export default function LayoutBoutique({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <TiroirPanier />
    </>
  );
}
