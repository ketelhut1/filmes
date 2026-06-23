import { NextRequest, NextResponse } from "next/server";
import { searchTitles } from "@/lib/db/queries";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q") ?? "";

  try {
    const results = await searchTitles(q);
    return NextResponse.json({ results });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Erro na busca" },
      { status: 500 }
    );
  }
}
