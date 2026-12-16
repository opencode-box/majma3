import { ImageResponse } from "next/og";
import { one } from "../../lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const KIND_EN: Record<string, string> = {
  project: "PROJECT",
  idea: "IDEA",
  open_source: "OPEN SOURCE",
  startup: "STARTUP",
};

export async function GET(req: Request) {
  const slug = new URL(req.url).searchParams.get("slug") ?? "";
  let p: any = null;
  try {
    p = slug
      ? await one<any>(
          `select p.slug, p.kind, pr.handle
             from projects p join profiles pr on pr.id = p.owner_id
            where p.slug = $1 and p.status = 'published'`,
          [slug]
        )
      : null;
  } catch {
    p = null;
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0c0c0c",
          padding: "72px 80px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <div
              style={{
                width: 60,
                height: 60,
                background: "#f2efe8",
                borderRadius: 12,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#0c0c0c",
                fontSize: 34,
              }}
            >
              M
            </div>
            <div style={{ display: "flex", fontSize: 40, color: "#f2efe8", letterSpacing: 1 }}>MAJMA3</div>
          </div>
          <div style={{ display: "flex", fontSize: 24, color: "#a8a39a", letterSpacing: 3 }}>
            {p ? KIND_EN[p.kind] ?? "PROJECT" : "COMMUNITY"}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 76, color: "#f2efe8", lineHeight: 1.2 }}>Projects, not profiles</div>
          <div style={{ display: "flex", fontSize: 32, color: "#a8a39a", marginTop: 18 }}>
            Show what you are building. Say what you need. Find the people.
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderTop: "2px solid rgba(242,239,232,0.18)", paddingTop: 28 }}>
          <div style={{ display: "flex", fontSize: 28, color: "#a8a39a" }}>{p ? `@${p.handle}` : "majma3"}</div>
          <div style={{ display: "flex", width: 100, height: 12, background: "#ff4a1c" }} />
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      headers: { "cache-control": "public, max-age=3600, s-maxage=86400" },
    }
  );
}
