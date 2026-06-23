import { NextRequest, NextResponse } from "next/server";
import { syncCatalog } from "@/lib/sync/watchmode";
import { getSupabaseAdmin } from "@/lib/supabase";

export const maxDuration = 300;

async function runSync() {
  const db = getSupabaseAdmin();
  const { data: log } = await db
    .from("sync_log")
    .insert({ status: "running" })
    .select("id")
    .single();

  try {
    const result = await syncCatalog();
    if (log?.id) {
      await db
        .from("sync_log")
        .update({
          status: "success",
          finished_at: new Date().toISOString(),
          titles_added: result.added,
          titles_updated: result.updated,
          message: result.message,
        })
        .eq("id", log.id);
    }
    return result;
  } catch (e) {
    const message = e instanceof Error ? e.message : "Erro no sync";
    if (log?.id) {
      await db
        .from("sync_log")
        .update({ status: "error", finished_at: new Date().toISOString(), message })
        .eq("id", log.id);
    }
    throw e;
  }
}

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  try {
    const result = await runSync();
    return NextResponse.json(result);
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Falha no sync" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  return GET(request);
}
