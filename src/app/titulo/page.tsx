"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { MediaDetailView } from "@/components/MediaDetailView";
import type { MediaType } from "@/lib/types";

function TituloContent() {
  const params = useSearchParams();
  const id = Number(params.get("id"));
  const tipo = params.get("tipo") as MediaType | null;

  if (!id || (tipo !== "movie" && tipo !== "tv")) {
    return (
      <div className="page-container py-20 text-center text-zinc-400">
        Título inválido.
      </div>
    );
  }

  return <MediaDetailView id={id} mediaType={tipo} />;
}

export default function TituloPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-violet-500 border-t-transparent" />
        </div>
      }
    >
      <TituloContent />
    </Suspense>
  );
}
