import type { Metadata, Viewport } from "next";
import { redirect } from "next/navigation";
import { autoriseScan } from "@/lib/boutique-stock";
import { Scanner } from "./scanner";

export const metadata: Metadata = {
  title: { absolute: "Scan du stock - Riftbound France" },
  robots: { index: false, follow: false },
  manifest: "/scan/manifest.webmanifest",
  appleWebApp: { capable: true, title: "Scan stock", statusBarStyle: "black-translucent" },
};
export const viewport: Viewport = { themeColor: "#1c1c1e", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default async function PageScan({ searchParams }: { searchParams: Promise<{ t?: string; refuse?: string }> }) {
  const { t, refuse } = await searchParams;
  // Le jeton du mail s'échange contre un cookie, puis disparaît de l'adresse.
  if (t) redirect(`/api/scan/session?t=${encodeURIComponent(t)}`);
  if (refuse || !(await autoriseScan())) {
    return (
      <div className="mx-auto max-w-md px-6 py-16 text-center">
        <h1 className="text-2xl font-bold text-ink">Lien expiré ou révoqué</h1>
        <p className="mt-3 text-ink-secondary">Crée un nouveau lien de scan depuis l&apos;admin, onglet « Réglages et accès ».</p>
      </div>
    );
  }
  return <Scanner />;
}
