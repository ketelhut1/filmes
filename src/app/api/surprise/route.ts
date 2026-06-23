import { NextRequest, NextResponse } from "next/server";
import { getRandomTitle } from "@/lib/db/queries";
import type { MediaType } from "@/lib/types";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const mediaType = searchParams.get("type") as MediaType;
  const providers = searchParams.get("providers")?.split(",").map(Number).filter(Boolean) ?? [];
  const exclude = searchParams.get("exclude")?.split(",").map(Number).filter(Boolean) ?? [];
  const genres = searchParams.get("genres")?.split(",").filter(Boolean) ?? [];
  const favoriteGenres = searchParams.get("taste")?.split(",").filter(Boolean) ?? [];
  const likedTitleIds = searchParams.get("liked")?.split(",").map(Number).filter(Boolean) ?? [];
  const mood = searchParams.get("mood") ?? "";

  if (mediaType !== "movie" && mediaType !== "tv") {
    return NextResponse.json({ error: "Tipo inválido" }, { status: 400 });
  }

  try {
    const item = await getRandomTitle(mediaType, providers, exclude, { genres, favoriteGenres, likedTitleIds, mood });
    return NextResponse.json({ item });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Erro ao sortear" },
      { status: 500 }
    );
  }
}
