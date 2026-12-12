"use client";

import { useState, useEffect, useRef } from "react";
import Link from "@/components/lien";
import { LogOut, User as UserIcon, Shield } from "lucide-react";
import { DiscordAvatar } from "@/components/discord-avatar";
import { useT } from "@/components/i18n-provider";

interface UserData {
  id: string;
  username: string;
  avatarUrl: string | null;
  discordName: string | null;
  riotGameName: string | null;
  role: string;
}

/**
 * `enLigne` : dans le panneau mobile, les liens du compte s'affichent à plat. Le menu
 * déroulant s'ouvrait sous l'avatar, au bas d'un panneau qui défile : à 375 px, « Mon
 * profil » tombait à 721 px, sous le bord visible du panneau (626 px), hors d'atteinte
 * (mesuré le 12 décembre 2026).
 */
export function UserMenu({ enLigne = false }: { enLigne?: boolean } = {}) {
  const t = useT();
  const [user, setUser] = useState<UserData | null>(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [reload, setReload] = useState(0);
  const [logoutLoading, setLogoutLoading] = useState(false);
  const [logoutError, setLogoutError] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => {
        if (!r.ok) throw new Error();
        return r.json();
      })
      .then((data) => {
        if (
          data !== null &&
          (typeof data !== "object" ||
            typeof data.id !== "string" ||
            typeof data.username !== "string" ||
            typeof data.role !== "string" ||
            (data.avatarUrl !== null && typeof data.avatarUrl !== "string") ||
            (data.discordName !== null && typeof data.discordName !== "string") ||
            (data.riotGameName !== null && typeof data.riotGameName !== "string"))
        ) throw new Error();
        setUser(data);
        setLoading(false);
      })
      .catch(() => {
        setLoadError(true);
        setLoading(false);
      });
  }, [reload]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const keyHandler = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", handler);
    document.addEventListener("keydown", keyHandler);
    return () => {
      document.removeEventListener("mousedown", handler);
      document.removeEventListener("keydown", keyHandler);
    };
  }, [open]);

  const retry = () => {
    setLoading(true);
    setLoadError(false);
    setReload((value) => value + 1);
  };

  const logout = async () => {
    setLogoutLoading(true);
    setLogoutError(false);
    try {
      const r = await fetch("/api/auth/logout", { method: "POST" });
      if (!r.ok) throw new Error();
      setUser(null);
      setOpen(false);
    } catch {
      setLogoutError(true);
    } finally {
      setLogoutLoading(false);
    }
  };

  if (loading) return null;

  if (loadError) {
    return (
      <div role="alert" className="flex items-center gap-2 text-sm text-error-light">
        <span>{t("Connexion indisponible")}</span>
        <button onClick={retry} className="min-h-11 rounded px-2 underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-arcane">
          {t("Réessayer")}
        </button>
      </div>
    );
  }

  if (!user) {
    return (
      <a
        href="/api/auth/discord"
        // Aqua comme la maquette Nuit : le violet de Discord était la seule couleur hors charte de la barre.
        title={t("Se connecter avec Discord")}
        className="flex h-10 items-center gap-2 whitespace-nowrap bg-arcane px-[18px] text-sm font-bold text-canvas transition-colors hover:bg-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-arcane"
      >
        <svg width="16" height="12" viewBox="0 0 71 55" fill="currentColor">
          <path d="M60.1 4.9A58.5 58.5 0 0045.4.2a.2.2 0 00-.2.1 40.8 40.8 0 00-1.8 3.7 54 54 0 00-16.2 0A37.4 37.4 0 0025.4.3a.2.2 0 00-.2-.1A58.4 58.4 0 0010.5 4.9a.2.2 0 00-.1.1C1.5 18 -.9 30.6.3 43a.3.3 0 00.1.2 58.7 58.7 0 0017.7 9 .2.2 0 00.3-.1 42 42 0 003.6-5.9.2.2 0 00-.1-.3 38.7 38.7 0 01-5.5-2.6.2.2 0 01 0-.4l1.1-.9a.2.2 0 01.2 0 41.9 41.9 0 0035.6 0 .2.2 0 01.2 0l1.1.9a.2.2 0 010 .4 36.4 36.4 0 01-5.5 2.6.2.2 0 00-.1.3 47.2 47.2 0 003.6 5.9.2.2 0 00.3.1A58.5 58.5 0 0070.6 43a.2.2 0 00.1-.2c1.4-14.5-2.4-27-10.1-38.2a.2.2 0 00-.1 0zM23.7 35.2c-3.3 0-6-3-6-6.7s2.7-6.7 6-6.7c3.4 0 6.1 3 6 6.7 0 3.7-2.6 6.7-6 6.7zm22.2 0c-3.3 0-6-3-6-6.7s2.6-6.7 6-6.7c3.3 0 6 3 6 6.7 0 3.7-2.6 6.7-6 6.7z" />
        </svg>
        {/* Entre lg et xl, la barre manque de place : le logo Discord seul, le mot reste lu à l'écran. */}
        <span className="lg:max-xl:sr-only">{t("Se connecter")}</span>
      </a>
    );
  }

  const avatar = (
    <DiscordAvatar
      src={user.avatarUrl}
      alt=""
      size={28}
      className="h-7 w-7 rounded-full object-cover"
      fallback={
        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-surface-raised">
          <UserIcon size={14} className="text-ink-muted" />
        </div>
      }
    />
  );

  const liens = (
    <>
      {user.role === "admin" && (
        <Link
          href="/admin"
          onClick={() => setOpen(false)}
          className="flex min-h-11 w-full items-center gap-2 rounded-lg px-3 text-sm text-corail transition-colors hover:bg-surface-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-arcane"
        >
          <Shield size={14} />
          {t("Administration")}
        </Link>
      )}
      <Link
        href="/profil"
        onClick={() => setOpen(false)}
        className="flex min-h-11 w-full items-center gap-2 rounded-lg px-3 text-sm text-ink-secondary transition-colors hover:bg-surface-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-arcane"
      >
        <UserIcon size={14} />
        {t("Mon profil")}
      </Link>
      <button
        onClick={logout}
        disabled={logoutLoading}
        className="flex min-h-11 w-full items-center gap-2 rounded-lg px-3 text-sm text-ink-secondary transition-colors hover:bg-surface-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-arcane"
      >
        <LogOut size={14} />
        {logoutLoading ? t("Déconnexion...") : t("Déconnexion")}
      </button>
      {logoutError && (
        <p role="alert" className="px-3 py-2 text-xs text-error-light">
          {t("La déconnexion a échoué. Réessayez.")}
        </p>
      )}
    </>
  );

  if (enLigne) {
    return (
      <div className="w-full">
        <div className="flex items-center gap-3 px-3 py-2">
          {avatar}
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-ink">{user.username}</p>
            {user.discordName && <p className="truncate text-xs text-ink-muted">@{user.discordName}</p>}
          </div>
        </div>
        {liens}
      </div>
    );
  }

  return (
    <div
      ref={ref}
      className="relative"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={triggerRef}
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-label={t("Menu utilisateur")}
        className="flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg px-2 transition-colors hover:bg-surface-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-arcane"
      >
        {avatar}
        <span className="hidden text-sm font-medium text-ink sm:block">{user.username}</span>
      </button>

      {/* Barre du bureau seulement : le panneau mobile passe `enLigne`. */}
      {open && (
        <div className="menu-deroulant absolute right-0 top-full mt-2 w-48 origin-top-right rounded-xl border border-hairline bg-surface p-1 shadow-xl">
          <div className="px-3 py-2 border-b border-hairline mb-1">
            <p className="text-sm font-medium text-ink truncate">{user.username}</p>
            {user.discordName && (
              <p className="text-xs text-ink-muted truncate">@{user.discordName}</p>
            )}
          </div>
          {liens}
        </div>
      )}
    </div>
  );
}
