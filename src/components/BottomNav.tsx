"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Clapperboard, Dices, History, QrCode } from "lucide-react";

const tabs = [
  { href: "/", label: "Início", icon: Clapperboard },
  { href: "/surpresa", label: "Surpresa", icon: Dices },
  { href: "/historico", label: "Histórico", icon: History },
  { href: "/instalar", label: "Instalar", icon: QrCode },
] as const;

export function BottomNav() {
  const pathname = usePathname();
  const hidden =
    pathname.startsWith("/titulo") ||
    pathname.includes("/filme/") ||
    pathname.includes("/serie/");

  if (hidden) return null;

  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-white/10 bg-zinc-950/95 backdrop-blur-xl pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto flex max-w-lg items-stretch">
        {tabs.map(({ href, label, icon: Icon }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`relative flex flex-1 flex-col items-center justify-center gap-0.5 py-2.5 min-h-[56px] transition active:scale-95 ${
                active ? "text-violet-400" : "text-zinc-500"
              }`}
            >
              <Icon className={`h-5 w-5 ${active ? "text-violet-400" : ""}`} strokeWidth={active ? 2.5 : 2} />
              <span className={`text-[10px] font-medium ${active ? "text-violet-400" : ""}`}>{label}</span>
              {active && <span className="absolute bottom-[calc(0.5rem+env(safe-area-inset-bottom))] h-0.5 w-8 rounded-full bg-violet-500" />}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
