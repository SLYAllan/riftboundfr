import type { NextRequest } from "next/server";
import { preflight, routeExtension } from "@/lib/boutique-ext";

export const OPTIONS = preflight;

/** Le bouton « Tester » des options de l'extension : le jeton est-il bon ? */
export function GET(req: NextRequest) {
  return routeExtension(req, async () => ({ ok: true }));
}
