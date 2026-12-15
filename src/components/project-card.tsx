import Link from "next/link";
import { lp, type Locale } from "../lib/i18n";
import { timeAgo } from "../lib/text";

const KIND_PATH: Record<string, string> = {
  project: "projects",
  idea: "ideas",
  open_source: "open-source",
  startup: "startups",
};

const KIND_STYLE: Record<string, string> = {
  idea: "border-dashed border-gold/60 bg-gold/10 text-[#7a5510]",
  project: "border-line bg-paper-2 text-ink-soft",
  open_source: "border-olive/40 bg-olive-soft text-olive",
  startup: "border-gold/50 bg-gold/15 text-[#7a5510]",
};

export function ProjectCard({ p, locale, t }: { p: any; locale: Locale; t: any }) {
  const path = `/${KIND_PATH[p.kind] ?? "projects"}/${p.slug}`;
  return (
    <article className="card p-5 flex flex-col gap-3 transition-colors hover:border-clay/50">
      <div className="flex items-center gap-2 flex-wrap">
        <span className={`chip ${KIND_STYLE[p.kind] ?? ""}`}>{t[p.kind] ?? p.kind}</span>
        {p.stage && <span className="text-xs text-ink-mute">{t[p.stage] ?? p.stage}</span>}
        {p.open_roles > 0 && (
          <span className="chip border-olive/40 bg-olive-soft text-olive">
            {p.open_roles} {t.openRoles}
          </span>
        )}
      </div>
      <h3 className="text-xl font-semibold leading-snug">
        <Link href={lp(locale, path)} className="hover:text-clay-deep">
          {p.name}
        </Link>
      </h3>
      <p className="text-ink-soft text-[0.95rem] leading-relaxed line-clamp-3">{p.tagline}</p>
      <div className="mt-auto flex items-center gap-3 pt-2 text-xs text-ink-mute border-t border-line/70">
        <span>@{p.owner_handle}</span>
        {p.category_name_ar && <span className="before:content-['·'] before:me-2">{locale === "ar" ? p.category_name_ar : p.category_name_en}</span>}
        <span className="ms-auto">{p.published_at ? timeAgo(p.published_at, locale) : ""}</span>
      </div>
    </article>
  );
}
