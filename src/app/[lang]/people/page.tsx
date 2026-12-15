import Link from "next/link";
import { getDict, lp, type Locale } from "../../../lib/i18n";
import { peopleList } from "../../../lib/data";
import { q } from "../../../lib/db";

export const dynamic = "force-dynamic";

export default async function People({
  params,
  searchParams,
}: {
  params: Promise<{ lang: Locale }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { lang } = await params;
  const sp = await searchParams;
  const t = getDict(lang);
  const skills = await q<any>(`select slug, name_ar, name_en from tags where kind = 'skill' order by usage_count desc, name_ar limit 18`);
  const filters = {
    q: typeof sp.q === "string" ? sp.q : "",
    skill: typeof sp.skill === "string" ? sp.skill : "",
    open: sp.open === "1",
    limit: 24,
  };
  const people = await peopleList(filters);
  return (
    <div className="container-page py-10">
      <h1 className="text-3xl font-bold">{t.people}</h1>
      <p className="text-ink-soft mt-2 max-w-2xl">{t.peopleSub}</p>
      <form method="get" className="mt-6 card p-4 flex flex-wrap items-end gap-3">
        <div className="min-w-56 flex-1">
          <label className="label" htmlFor="q">{t.search}</label>
          <input id="q" name="q" defaultValue={filters.q} className="field" placeholder={lang === "ar" ? "اسم أو مهارة" : "Name or skill"} />
        </div>
        <div>
          <label className="label" htmlFor="skill">{t.filterSkill}</label>
          <select id="skill" name="skill" defaultValue={filters.skill} className="field">
            <option value="">{t.all}</option>
            {skills.map((s: any) => <option key={s.slug} value={s.slug}>{lang === "ar" ? s.name_ar : s.name_en}</option>)}
          </select>
        </div>
        <label className="flex items-center gap-2 text-sm pb-2">
          <input type="checkbox" name="open" value="1" defaultChecked={filters.open} />
          {t.openToCollab}
        </label>
        <button className="btn btn-primary">{t.search}</button>
      </form>
      {people.length === 0 ? (
        <div className="card p-10 text-center mt-6">
          <p className="font-semibold">{t.empty}</p>
          <p className="text-sm text-ink-mute mt-1">{lang === "ar" ? "جرّب تشيل الفلاتر." : "Try clearing the filters."}</p>
          <Link href={lp(lang, "/people")} className="btn btn-ghost mt-4 inline-flex">{t.clearFilters}</Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {people.map((p: any) => (
            <article key={p.id} className="card p-5">
              <h2 className="font-semibold text-lg">
                <Link href={lp(lang, `/u/${p.handle}`)} className="hover:text-clay-deep">{p.display_name || `@${p.handle}`}</Link>
              </h2>
              <p className="text-sm text-ink-soft mt-1 line-clamp-2">{p.headline || ""}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {(p.skills ?? []).slice(0, 3).map((s: string) => <span key={s} className="chip">{s}</span>)}
              </div>
              {p.open_to_collab && <p className="mt-3 text-xs text-olive font-semibold">{t.openToCollab}</p>}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
