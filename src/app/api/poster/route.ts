import { NextRequest, NextResponse } from "next/server";
import { resolvePosterUrl } from "@/data/posters";
import { fetchCatalogPoster } from "@/lib/tmdb-posters";

export async function GET(request: NextRequest) {
  const id = Number(request.nextUrl.searchParams.get("id"));
  if (!id) return NextResponse.json({ url: null }, { status: 400 });

  const cached = resolvePosterUrl(id, null);
  if (cached) return NextResponse.json({ url: cached });

  try {
    const url = await fetchCatalogPoster(id);
    return NextResponse.json({ url });
  } catch {
    return NextResponse.json({ url: null });
  }
}
