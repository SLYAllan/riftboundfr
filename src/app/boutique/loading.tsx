// La forme de la page qui arrive : des tuiles au format d'une carte, pas les barres
// génériques du site, pour que rien ne saute quand les vraies arrivent.
export default function ChargementBoutique() {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6" aria-busy="true" aria-label="Chargement de la boutique">
      <div className="h-4 w-40 animate-pulse rounded bg-surface-raised motion-reduce:animate-none" />
      <div className="mt-6 h-10 w-56 animate-pulse rounded bg-surface-raised motion-reduce:animate-none" />
      <div className="mt-8 h-14 animate-pulse rounded-xl bg-surface motion-reduce:animate-none" />
      <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {Array.from({ length: 10 }, (_, i) => (
          <li key={i} className="space-y-2">
            <div className="aspect-[744/1039] animate-pulse rounded-xl bg-surface-raised motion-reduce:animate-none" />
            <div className="h-4 w-3/4 animate-pulse rounded bg-surface-raised motion-reduce:animate-none" />
            <div className="h-3 w-1/2 animate-pulse rounded bg-surface-raised motion-reduce:animate-none" />
          </li>
        ))}
      </ul>
    </div>
  );
}
