"use client";

import { Globe, Smartphone, Cloud } from "lucide-react";

export function ApkInstallGuide() {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://seu-app.vercel.app";

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-violet-500/30 bg-gradient-to-br from-violet-950/40 to-zinc-900 p-5">
        <div className="flex items-center gap-3 mb-3">
          <Cloud className="h-6 w-6 text-violet-400" />
          <h2 className="font-bold text-white">App na nuvem</h2>
        </div>
        <p className="text-sm text-zinc-400">
          O catálogo fica em um <strong className="text-zinc-200">banco de dados online</strong> que
          atualiza automaticamente todos os dias. Acesse de qualquer lugar com internet.
        </p>
      </div>

      <div className="space-y-3 rounded-2xl border border-white/10 bg-zinc-900/80 p-5">
        <p className="text-sm font-semibold text-white flex items-center gap-2">
          <Globe className="h-4 w-4 text-violet-400" />
          Pelo navegador (mais fácil)
        </p>
        <p className="text-sm text-zinc-400">
          Acesse no celular:
        </p>
        <code className="block break-all rounded-lg bg-black/40 p-3 text-xs text-violet-300">
          {appUrl}
        </code>
        <p className="text-xs text-zinc-500">
          Adicione à tela inicial pelo menu do navegador.
        </p>
      </div>

      <div className="space-y-3 rounded-2xl border border-white/10 bg-zinc-900/80 p-5">
        <p className="text-sm font-semibold text-white flex items-center gap-2">
          <Smartphone className="h-4 w-4 text-violet-400" />
          APK Android
        </p>
        <ol className="space-y-2 text-sm text-zinc-400">
          <li>1. Publique o app na Vercel (grátis)</li>
          <li>2. Rode <code className="text-zinc-300">npm run apk</code></li>
          <li>3. Build APK no Android Studio</li>
        </ol>
      </div>
    </div>
  );
}
