import { EcranDecklist } from "./decklist";

export const dynamic = "force-dynamic";

/** La decklist d'un joueur en plein écran : `?joueur=1` ou `?joueur=2`, une source OBS chacun. */
export default async function PageDecklist({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ joueur?: string }> }) {
  const { token } = await params;
  const { joueur } = await searchParams;
  return <EcranDecklist token={token} joueur={joueur === "2" ? 1 : 0} />;
}
