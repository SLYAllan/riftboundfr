import Link from "@/components/lien";
import Image from "next/image";
import { isAdmin } from "@/lib/auth";
import { cheminCourant } from "@/lib/i18n-server";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/admin", label: "Tableau de bord" },
  { href: "/admin/articles", label: "Articles" },
  { href: "/admin/decks", label: "Decks" },
  { href: "/admin/tier-list", label: "Tier lists" },
  { href: "/admin/events", label: "Événements" },
  { href: "/admin/boutique", label: "Boutique" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await isAdmin();
  const chemin = await cheminCourant();
  // La page en cours, surlignée comme dans la maquette : sans repère, rien ne disait où l'on était.
  const actif = (href: string) => (href === "/admin" ? chemin === "/admin" : chemin.startsWith(href));

  if (!admin) {
    return <>{children}</>;
  }

  return (
    // Colonne sur mobile, deux colonnes à partir de md : la barre latérale figée à
    // 240px plus p-8 faisait déborder l'écran jusqu'à 722px de large à 390px.
    <div className="min-h-dvh flex flex-col md:flex-row bg-canvas">
      <aside className="w-full md:w-60 shrink-0 bg-surface border-b md:border-b-0 md:border-r border-hairline p-4 md:p-6 flex flex-row md:flex-col flex-wrap gap-2">
        <Link href="/admin" className="flex w-full items-center gap-2.5 md:mb-6">
          <Image src="/logorbfr.png" alt="Riftbound France" width={224} height={112} className="h-7 w-auto" />
          <span className="text-sm text-ink-secondary">Administration</span>
        </Link>
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-current={actif(item.href) ? "page" : undefined}
            className={cn(
              "px-3 py-2 text-sm transition-colors",
              actif(item.href) ? "bg-surface-raised font-semibold text-ink" : "text-ink-secondary hover:bg-surface-raised hover:text-ink",
            )}
          >
            {item.label}
          </Link>
        ))}
        <div className="md:mt-auto">
          <Link href="/" className="block px-3 py-2 text-ink-muted hover:text-ink text-sm">
            ← Retour au site
          </Link>
        </div>
      </aside>
      <div className="min-w-0 flex-1 p-4 sm:p-6 md:p-8">{children}</div>
    </div>
  );
}
