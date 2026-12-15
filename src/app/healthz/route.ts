import { NextResponse } from "next/server";
import { one } from "../../lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const row = await one<{ ok: number }>("select 1 as ok");
    return NextResponse.json({ status: "ok", db: row?.ok === 1 ? "ok" : "error", ts: new Date().toISOString() });
  } catch (err: any) {
    return NextResponse.json({ status: "degraded", db: "error", message: String(err?.message ?? err) }, { status: 503 });
  }
}
