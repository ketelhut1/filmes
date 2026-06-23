import Link from "next/link";
import { Clapperboard, QrCode } from "lucide-react";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-zinc-950/90 backdrop-blur-xl pt-[env(safe-area-inset-top)]">
      <div className="mx-auto flex max-w-lg items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2.5 active:opacity-80">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-fuchsia-600 shadow-lg shadow-violet-500/20">
            <Clapperboard className="h-5 w-5 text-white" />
          </div>
          <div>
            <span className="text-base font-bold tracking-tight text-white">Tião Filmes</span>
            <p className="text-[10px] uppercase tracking-widest text-zinc-500">Seu guia de filmes</p>
          </div>
        </Link>
        <Link
          href="/instalar"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-zinc-400 active:bg-violet-500/20 active:text-violet-400"
          title="Instalar no celular"
        >
          <QrCode className="h-5 w-5" />
        </Link>
      </div>
    </header>
  );
}
