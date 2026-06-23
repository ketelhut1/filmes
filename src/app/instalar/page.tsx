import { InstallQR } from "@/components/InstallQR";
import { ApkInstallGuide } from "@/components/ApkInstallGuide";
import { DeployGuide } from "@/components/DeployGuide";

export default function InstalarPage() {
  return (
    <div className="page-container space-y-6">
      <section className="space-y-1 text-center">
        <h1 className="text-2xl font-bold text-white">Abrir no celular</h1>
        <p className="text-sm text-zinc-400">
          Escaneie o QR code ou acesse o link de qualquer lugar com internet
        </p>
      </section>
      <InstallQR />
      <DeployGuide />
      <details className="rounded-xl border border-white/10 bg-zinc-900/50 p-4">
        <summary className="cursor-pointer text-sm text-zinc-400">Instalar APK Android (avançado)</summary>
        <div className="mt-4">
          <ApkInstallGuide />
        </div>
      </details>
    </div>
  );
}
