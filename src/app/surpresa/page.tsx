import { SurpriseMe } from "@/components/SurpriseMe";
import { ProviderFilter } from "@/components/ProviderFilter";
import { PreferenceQuiz } from "@/components/PreferenceQuiz";

export default function SurpresaPage() {
  return (
    <div className="page-container space-y-6">
      <section className="space-y-1">
        <h1 className="text-2xl font-bold text-white">Surpresa</h1>
        <p className="text-sm text-zinc-400">
          Escolha o gênero e deixe o app sortear com base no seu perfil.
        </p>
      </section>
      <PreferenceQuiz />
      <ProviderFilter />
      <SurpriseMe fullPage />
    </div>
  );
}
