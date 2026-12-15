import type { MetadataRoute } from "next";
import { q } from "../lib/db";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const seg = (k: string) => (k === "open_source" ? "open-source" : k === "startup" ? "startups" : k === "idea" ? "ideas" : "projects");
  let projects: any[] = [];
  let profiles: any[] = [];
  try {
    projects = await q<any>(`select slug, kind, updated_at from projects where status = 'published' order by published_at desc limit 500`);
    profiles = await q<any>(`select handle from profiles where status = 'active' and is_complete = true limit 500`);
  } catch {}
  return [
    { url: `${base}/`, changeFrequency: "daily", priority: 1 },
    { url: `${base}/explore`, changeFrequency: "hourly", priority: 0.9 },
    { url: `${base}/people`, changeFrequency: "daily", priority: 0.7 },
    { url: `${base}/collaboration`, changeFrequency: "daily", priority: 0.7 },
    ...projects.map((p) => ({ url: `${base}/${seg(p.kind)}/${p.slug}`, lastModified: new Date(p.updated_at), priority: 0.8 })),
    ...profiles.map((p) => ({ url: `${base}/u/${p.handle}`, priority: 0.5 })),
  ];
}
