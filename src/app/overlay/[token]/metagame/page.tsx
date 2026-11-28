import { EcranMetagame } from "./metagame";

export const dynamic = "force-dynamic";

/** La répartition des Légendes du tournoi, en plein écran : une source OBS à part. */
export default async function PageMetagame({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <EcranMetagame token={token} />;
}
