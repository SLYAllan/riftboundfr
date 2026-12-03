/**
 * Essai de la rétractation en ligne sur une base locale, sans serveur : la route est
 * appelée directement, sur une commande créée pour l'occasion puis effacée. Sans SMTP,
 * c'est le chemin d'échec du mail qui est vérifié : la déclaration doit rester.
 * Sort en 1 au premier écart.
 *
 *   DATABASE_URL=<base locale> SESSION_SECRET=<au choix> NEXT_PUBLIC_SITE_URL=http://localhost:3100 \
 *     npx tsx scripts/boutique-essai-retractation.mts
 */
import { PrismaClient } from "@prisma/client";
import { NextRequest } from "next/server";
import { POST } from "@/app/api/boutique/retractation/route";
import { cleCommande } from "@/lib/boutique-serveur";

if (!/127\.0\.0\.1|localhost/.test(process.env.DATABASE_URL ?? "")) throw new Error("Base locale seulement : ce script crée des commandes.");
if (process.env.SMTP_HOST) throw new Error("Retirer SMTP_HOST : l'essai ne doit envoyer aucun mail.");

const prisma = new PrismaClient();
let echecs = 0;
const verifier = (ok: boolean, texte: string) => {
  console.log(`${ok ? "ok  " : "ÉCHEC"} ${texte}`);
  if (!ok) echecs++;
};

const article = await prisma.shopListing.findFirstOrThrow({ select: { id: true } });
const commande = await prisma.order.create({
  data: {
    status: "PAID", invoiceNumber: `ESSAI-${Date.now()}`, email: "acheteur@exemple.test", name: "Ana Essai", subtotal: 500, total: 500,
    items: { create: [{ listingId: article.id, titleSnapshot: "Article d'essai", unitPrice: 500, quantity: 1 }] },
  },
  include: { items: true },
});

let ip = 0;
async function envoyer(corps: Record<string, unknown>) {
  // Une adresse par appel : la limite par IP n'est pas ce qu'on essaie ici.
  const req = new NextRequest("http://localhost/api/boutique/retractation", {
    method: "POST", headers: { "x-real-ip": `10.0.0.${++ip}` }, body: JSON.stringify(corps),
  });
  const r = await POST(req);
  return { status: r.status, corps: await r.json() };
}

try {
  const bonne = {
    commande: commande.id, cle: cleCommande(commande.id), nom: "Ana Essai", email: "accuse@exemple.test",
    articles: [commande.items[0].id],
  };
  verifier((await envoyer({ ...bonne, cle: "0".repeat(32) })).status === 409, "une clé fausse est refusée");
  verifier((await envoyer({ ...bonne, articles: [] })).status === 409, "sans article, refus");
  verifier((await prisma.withdrawal.count({ where: { orderId: commande.id } })) === 0, "un refus n'écrit rien");

  const r = await envoyer(bonne);
  verifier(r.status === 200 && r.corps.texte?.includes(commande.invoiceNumber), "la déclaration est acceptée et rend son contenu");
  verifier(r.corps.accuseEnvoye === false, "sans SMTP, l'échec de l'accusé est dit");
  const ecrites = await prisma.withdrawal.findMany({ where: { orderId: commande.id } });
  verifier(ecrites.length === 1 && ecrites[0].content === r.corps.texte && ecrites[0].ackSentAt === null, "elle reste en base, accusé marqué non envoyé");
  verifier((await prisma.order.findUniqueOrThrow({ where: { id: commande.id } })).status === "PAID", "la commande n'est ni annulée ni remboursée");

  for (let i = 0; i < 4; i++) await envoyer(bonne);
  verifier((await envoyer(bonne)).status === 409, "la sixième déclaration est refusée");
} finally {
  await prisma.withdrawal.deleteMany({ where: { orderId: commande.id } });
  await prisma.order.delete({ where: { id: commande.id } });
  await prisma.$disconnect();
}
process.exit(echecs ? 1 : 0);
