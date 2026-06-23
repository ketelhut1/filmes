"use client";

import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Smartphone, Share, Globe } from "lucide-react";

function resolveAppUrl(): string {
  if (typeof window !== "undefined") return window.location.origin;
  const env = process.env.NEXT_PUBLIC_APP_URL ?? "";
  if (env.startsWith("http://192.168.") || env.startsWith("http://localhost") || env.startsWith("http://127.")) {
    return "";
  }
  return env;
}

function isLocalNetwork(url: string): boolean {
  return (
    url.includes("localhost") ||
    url.includes("127.0.0.1") ||
    url.includes("192.168.") ||
    url.includes("10.0.") ||
    url.startsWith("http://0.0.0.0")
  );
}

export function InstallQR() {
  const [appUrl, setAppUrl] = useState("");

  useEffect(() => {
    setAppUrl(resolveAppUrl());
  }, []);

  const localOnly = !appUrl || isLocalNetwork(appUrl);

  return (
    <div className="space-y-5">
      <div className="flex flex-col items-center rounded-2xl border border-white/10 bg-white p-6 shadow-xl">
        {appUrl ? (
          <>
            <QRCodeSVG value={appUrl} size={220} level="M" marginSize={2} bgColor="#ffffff" fgColor="#09090b" />
            <p className="mt-4 break-all text-center text-sm font-semibold text-zinc-800">{appUrl}</p>
            <p className="mt-1 text-center text-xs text-zinc-500">Escaneie com a câmera do celular</p>
          </>
        ) : (
          <div className="flex h-[220px] w-[220px] items-center justify-center rounded-xl bg-zinc-100 text-sm text-zinc-500">
            Carregando...
          </div>
        )}
      </div>

      <div className="space-y-3 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-4 text-sm text-zinc-300">
        <p className="font-semibold text-white flex items-center gap-2">
          <Smartphone className="h-4 w-4 text-emerald-400" />
          Instalar na tela inicial
        </p>
        <p className="text-xs text-zinc-400">
          <strong className="text-zinc-300">Android:</strong> menu ⋮ → Adicionar à tela inicial
        </p>
        <p className="text-xs text-zinc-400">
          <strong className="text-zinc-300">iPhone:</strong>{" "}
          <Share className="inline h-3 w-3" /> Compartilhar → Adicionar à Tela de Início
        </p>
        {localOnly ? (
          <p className="text-xs text-amber-400/90">
            Você está na rede local. Para acessar de qualquer lugar (4G, outra Wi‑Fi), publique o app na internet.
          </p>
        ) : (
          <p className="text-xs text-emerald-400/90 flex items-center gap-1">
            <Globe className="h-3 w-3" />
            Funciona em qualquer rede com internet — 4G, Wi‑Fi, etc.
          </p>
        )}
      </div>
    </div>
  );
}
