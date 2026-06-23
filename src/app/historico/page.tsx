import { HistoryList } from "@/components/HistoryList";

export default function HistoricoPage() {
  return (
    <div className="page-container">
      <section className="space-y-1">
        <h1 className="text-2xl font-bold text-white">Histórico</h1>
        <p className="text-sm text-zinc-400">
          Tudo que você marcou como assistido fica salvo neste celular.
        </p>
      </section>
      <HistoryList />
      <p className="pt-4 text-center text-[10px] text-zinc-700">
        Dados por TMDB e JustWatch
      </p>
    </div>
  );
}
