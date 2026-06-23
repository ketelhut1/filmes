import { NextRequest, NextResponse } from "next/server";
import { getTitleById } from "@/lib/db/queries";
import type { MediaType } from "@/lib/types";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const mediaType = request.nextUrl.searchParams.get("type") as MediaType;

  if (mediaType !== "movie" && mediaType !== "tv") {
    return NextResponse.json({ error: "Tipo inválido" }, { status: 400 });
  }

  try {
    const title = await getTitleById(Number(id), mediaType);
    if (!title) return NextResponse.json(null, { status: 404 });
    return NextResponse.json(title);
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Erro ao buscar título" },
      { status: 500 }
    );
  }
}
