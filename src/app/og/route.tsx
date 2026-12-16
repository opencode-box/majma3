import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { one } from "../../lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const KIND_AR: Record<string, string> = {
  project: "مشروع",
  idea: "فكرة",
  open_source: "مفتوح المصدر",
  startup: "ستارت أب",
};

const fontPath = (file: string) => path.join(process.cwd(), "public", "fonts", file);

export async function GET(req: Request) {
  const slug = new URL(req.url).searchParams.get("slug") ?? "";
  const p = slug
    ? await one<any>(
        `select p.name, p.tagline, p.kind, pr.handle
           from projects p join profiles pr on pr.id = p.owner_id
          where p.slug = $1 and p.status = 'published'`,
        [slug]
      )
    : null;

  const [kufi, sans] = await Promise.all([
    readFile(fontPath("NotoKufiArabic-variable.ttf")),
    readFile(fontPath("NotoSansArabic-variable.ttf")),
  ]);

  const title = p?.name ?? "مَجمَع";
  const titleSize = title.length > 40 ? 58 : title.length > 26 ? 68 : 82;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          direction: "rtl",
          background: "#f2efe8",
          padding: "64px 72px 56px",
          fontFamily: "Noto Sans Arabic",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div
              style={{
                width: 52,
                height: 52,
                background: "#0c0c0c",
                borderRadius: 10,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#f2efe8",
                fontSize: 30,
                fontFamily: "Noto Kufi Arabic",
                paddingBottom: 4,
              }}
            >
              م
            </div>
            <div style={{ display: "flex", fontSize: 38, color: "#0c0c0c", fontFamily: "Noto Kufi Arabic" }}>مَجمَع</div>
          </div>
          <div style={{ display: "flex", fontSize: 24, color: "#6f6a60" }}>
            {p ? KIND_AR[p.kind] ?? p.kind : "مجتمع عربي للمشاريع"}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", flex: 1, justifyContent: "center" }}>
          <div
            style={{
              display: "flex",
              fontSize: titleSize,
              lineHeight: 1.3,
              color: "#0c0c0c",
              fontFamily: "Noto Kufi Arabic",
            }}
          >
            {title}
          </div>
          {p?.tagline ? (
            <div style={{ display: "flex", fontSize: 32, lineHeight: 1.6, color: "#3b3b36", marginTop: 20 }}>
              {p.tagline.length > 110 ? p.tagline.slice(0, 110) + "…" : p.tagline}
            </div>
          ) : (
            <div style={{ display: "flex", fontSize: 32, lineHeight: 1.6, color: "#3b3b36", marginTop: 20 }}>
              المشروع هو البطل، مش البروفايل
            </div>
          )}
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "2px solid rgba(12,12,12,0.12)",
            paddingTop: 24,
          }}
        >
          <div style={{ display: "flex", fontSize: 26, color: "#6f6a60", direction: "ltr" }}>
            {p ? `@${p.handle}` : "majma3"}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ display: "flex", fontSize: 24, color: "#6f6a60" }}>اعرض اللي بتبنيه</div>
            <div style={{ display: "flex", width: 92, height: 10, background: "#ff4a1c" }} />
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: "Noto Kufi Arabic", data: kufi, weight: 400 as const, style: "normal" as const },
        { name: "Noto Sans Arabic", data: sans, weight: 400 as const, style: "normal" as const },
      ],
      headers: { "cache-control": "public, max-age=3600, s-maxage=86400" },
    }
  );
}
