import { Casters } from "./casters";

export const dynamic = "force-dynamic";

/** Les plaques des casters : une source navigateur à part dans OBS, fond transparent. */
export default async function PageCasters({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <Casters token={token} />;
}
