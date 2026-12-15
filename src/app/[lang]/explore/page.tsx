import Link from "next/link";
import { lp, getDict, type Locale } from "../../../lib/i18n";
import { exploreProjects, taxonomies } from "../../../lib/data";
import { ProjectCard } from "../../../components/project-card";
import { q } from "../../../lib/db";

export const dynamic = "force-dynamic";

type SP = Record<string, string | string[] | undefined>;
const val = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function Explore({
  params,
  searchParams,
}: {
  params: Promise<{ lang: Locale }>;
  searchParams: Promise<SP>;
}) {
  const { lang } = await params;
  const sp = await searchParams;
  const t = getDict(lang);
  const [{ categories, types }, skills] = await Promise.all([
    taxonomies(),
    q<any>(`select slug, name_ar, name_en from tags where kind = 'skill' order by usage_count desc, name_ar limit 24`),
  ]);
  const filters = {
    kind: val(sp.kind),
    category: val(sp.category),
    type: val(sp.type),
    stage: val(sp.stage),
    skill: val(sp.skill),
    hasOpen: val(sp.has_open) === "1",
    q: val(sp.q),
    sort: (val(sp.sort) || "latest") as "latest" | "activity",
    limit: 24,
  };
  const { items } = await exploreProjects(filters);
  const kinds = [
    ["", t.all],
    ["project", t.project],
    ["idea", t.idea],
    ["open_source", t.open_source],
    ["startup", t.startup],
  ] as const;
  const stages = ["", "idea", "prototype", "mvp", "launched", "growing"] as const;

  return (
    <div className="container-page py-10">
      <header className="max-w-2xl">
        <h1 className="text-3xl font-bold">{t.explore}</h1>
        <p className="text-ink-soft mt-2">{t.exploreSub}</p>
      </header>

      <form method="get" className="mt-6 card p-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-6 items-end">
        <div className="lg:col-span-2">
          <label className="label" htmlFor="q">{t.search}</label>
          <input id="q" name="q" defaultValue={filters.q} placeholder={t.searchPlaceholder} className="field" />
        </div>
        <div>
          <label className="label" htmlFor="kind">{t.filterKind}</label>
          <select id="kind" name="kind" defaultValue={filters.kind} className="field">
            {kinds.map(([v, label]) => <option key={v} value={v}>{label}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="category">{t.filterCategory}</label>
          <select id="category" name="category" defaultValue={filters.category} className="field">
            <option value="">{t.all}</option>
            {categories.map((c: any) => <option key={c.slug} value={c.slug}>{lang === "ar" ? c.name_ar : c.name_en}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="stage">{t.filterStage}</label>
          <select id="stage" name="stage" defaultValue={filters.stage} className="field">
            {stages.map((s) => <option key={s} value={s}>{s ? t[s] : t.all}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="sort">{t.sortLatest}</label>
          <select id="sort" name="sort" defaultValue={filters.sort} className="field">
            <option value="latest">{t.sortLatest}</option>
            <option value="activity">{t.sortActivity}</option>
          </select>
        </div>
        <div>
          <label className="label" htmlFor="type">{t.filterType}</label>
          <select id="type" name="type" defaultValue={filters.type} className="field">
            <option value="">{t.all}</option>
            {types.map((c: any) => <option key={c.slug} value={c.slug}>{lang === "ar" ? c.name_ar : c.name_en}</option>)}
          </select>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="has_open" value="1" defaultChecked={filters.hasOpen} />
          {t.filterOpen}
        </label>
        <div className="flex gap-2 lg:col-span-2">
          <button className="btn btn-primary" type="submit">{t.search}</button>
          <Link href={lp(lang, "/explore")} className="btn btn-ghost">{t.clearFilters}</Link>
        </div>
      </form>

      <div className="mt-4 flex flex-wrap gap-2">
        {skills.map((s: any) => (
          <Link
            key={s.slug}
            href={`${lp(lang, "/explore")}?skill=${s.slug}`}
            className={`chip ${filters.skill === s.slug ? "border-clay text-clay-deep bg-clay/10" : ""}`}
          >
            {lang === "ar" ? s.name_ar : s.name_en}
          </Link>
        ))}
      </div>

      <p className="mt-6 text-sm text-ink-mute">
        {items.length} {lang === "ar" ? "نتيجة" : "results"}
      </p>
      {items.length === 0 ? (
        <div className="card p-10 text-center mt-3">
          <p className="text-lg font-semibold">{t.empty}</p>
          <div className="mt-4 flex justify-center gap-3">
            <Link href={lp(lang, "/explore")} className="btn btn-ghost">{t.clearFilters}</Link>
            <Link href={lp(lang, "/projects/new")} className="btn btn-primary">{t.newProject}</Link>
          </div>
        </div>
      ) : (
        <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((p) => <ProjectCard key={p.id} p={p} locale={lang} t={t} />)}
        </div>
      )}
    </div>
  );
}
