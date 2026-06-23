"use client";

import { useEffect, useState } from "react";
import { Cloud, Copy, Check } from "lucide-react";

function isLocalNetwork(url: string): boolean {
  return (
    url.includes("localhost") ||
    url.includes("127.0.0.1") ||
    url.includes("192.168.") ||
    url.startsWith("http://0.0.0.0")
  );
}

export function DeployGuide() {
  const [url, setUrl] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setUrl(window.location.origin);
  }, []);

  const localOnly = !url || isLocalNetwork(url);

  const copy = async () => {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!localOnly) {
    return (
      <div className="rounded-2xl border border-violet-500/30 bg-violet-950/30 p-4 space-y-2">
        <p className="flex items-center gap-2 text-sm font-semibold text-white">
          <Cloud className="h-4 w-4 text-violet-400" />
          App na internet
        </p>
        <p className="text-xs text-zinc-400">
          Compartilhe este link com qualquer pessoa, de qualquer rede:
        </p>
        <div className="flex items-center gap-2">
          <code className="flex-1 truncate rounded-lg bg-black/40 px-3 py-2 text-xs text-violet-300">{url}</code>
          <button
            type="button"
            onClick={copy}
            className="rounded-lg bg-violet-600 p-2 text-white min-h-[36px] min-w-[36px] flex items-center justify-center"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-amber-500/30 bg-amber-950/20 p-4 space-y-3">
      <p className="flex items-center gap-2 text-sm font-semibold text-amber-200">
        <Cloud className="h-4 w-4" />
        Acessar fora da sua rede
      </p>
      <p className="text-xs text-zinc-400 leading-relaxed">
        Para usar em 4G ou outra Wi‑Fi, publique o app na Vercel (grátis):
      </p>
      <ol className="text-xs text-zinc-400 space-y-1.5 list-decimal list-inside">
        <li>Crie conta em <strong className="text-zinc-300">vercel.com</strong></li>
        <li>Suba o projeto no GitHub</li>
        <li>Importe o repositório na Vercel</li>
        <li>Configure as variáveis do <code className="text-amber-300">.env.local</code></li>
        <li>Use a URL <code className="text-amber-300">https://seu-app.vercel.app</code> no celular</li>
      </ol>
    </div>
  );
}
