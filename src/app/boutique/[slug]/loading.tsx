// La fiche produit en attente : le grand visuel à gauche, le tableau des exemplaires à droite.
export default function ChargementFiche() {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6" aria-busy="true" aria-label="Chargement de l'article">
      <div className="h-4 w-64 animate-pulse rounded bg-surface-raised motion-reduce:animate-none" />
      <div className="mt-6 grid gap-8 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-12">
        <div className="mx-auto aspect-[744/1039] w-full max-w-[440px] animate-pulse rounded-xl bg-surface-raised motion-reduce:animate-none" />
        <div className="space-y-4">
          <div className="h-10 w-3/4 animate-pulse rounded bg-surface-raised motion-reduce:animate-none" />
          <div className="h-4 w-1/2 animate-pulse rounded bg-surface-raised motion-reduce:animate-none" />
          <div className="h-48 animate-pulse rounded-xl bg-surface motion-reduce:animate-none" />
          <div className="h-24 animate-pulse rounded-xl bg-surface motion-reduce:animate-none" />
        </div>
      </div>
    </div>
  );
}
