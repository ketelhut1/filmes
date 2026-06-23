import { NextRequest, NextResponse } from "next/server";
import { discoverTitles } from "@/lib/db/queries";
import type { MediaType } from "@/lib/types";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const mediaType = searchParams.get("type") as MediaType;
  const page = Number(searchParams.get("page") ?? "1");
  const providers = searchParams.get("providers")?.split(",").map(Number).filter(Boolean) ?? [];
  const genres = searchParams.get("genres")?.split(",").filter(Boolean) ?? [];
  const favoriteGenres = searchParams.get("taste")?.split(",").filter(Boolean) ?? [];
  const likedTitleIds = searchParams.get("liked")?.split(",").map(Number).filter(Boolean) ?? [];
  const mood = searchParams.get("mood") ?? "";

  if (mediaType !== "movie" && mediaType !== "tv") {
    return NextResponse.json({ error: "Tipo inválido" }, { status: 400 });
  }

  try {
    const data = await discoverTitles(mediaType, providers, page, { genres, favoriteGenres, likedTitleIds, mood });
    return NextResponse.json(data);
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Erro ao buscar títulos" },
      { status: 500 }
    );
  }
}
