import Link from "next/link";
import { getDict, lp, type Locale } from "../../../lib/i18n";
import { q } from "../../../lib/db";
import { currentUser } from "../../../lib/auth";
import { timeAgo } from "../../../lib/text";
import { createListing } from "../../../lib/actions";

export const dynamic = "force-dynamic";

export default async function Collaboration({
  params,
  searchParams,
}: {
  params: Promise<{ lang: Locale }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { lang } = await params;
  const sp = await searchParams;
  const t = getDict(lang);
  const user = await currentUser();
  const listings = await q<any>(
    `select l.*, p.handle, p.display_name, p.headline,
            coalesce((select json_agg(tg.name_ar) from listing_tags lt join tags tg on tg.id = lt.tag_id where lt.listing_id = l.id), '[]') as skills
       from collaboration_listings l join profiles p on p.id = l.profile_id
      where l.status = 'published' and p.status = 'active'
      order by l.created_at desc limit 40`
  );
  return (
    <div className="container-page py-10">
      <h1 className="text-3xl font-bold">{t.collaboration}</h1>
      <p className="text-ink-soft mt-2 max-w-2xl">{t.collaborationSub}</p>
      {sp.error && <p className="mt-4 rounded-lg border border-danger/40 bg-danger/5 px-4 py-2 text-sm text-danger">{String(sp.error)}</p>}
      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="space-y-3">
          {listings.length === 0 && <p className="text-sm text-ink-mute">{lang === "ar" ? "مفيش عروض تعاون لسه." : "No collaboration listings yet."}</p>}
          {listings.map((l: any) => (
            <article key={l.id} className="card p-5">
              <div className="flex flex-wrap items-center gap-2">
                <Link href={lp(lang, `/u/${l.handle}`)} className="font-semibold hover:text-clay-deep">{l.display_name || `@${l.handle}`}</Link>
                <span className="chip">{l.intent === "find_team" ? (lang === "ar" ? "بيدوّر على فريق" : "Looking for a team") : l.intent === "join_project" ? (lang === "ar" ? "عايز ينضم لمشروع" : "Wants to join a project") : (lang === "ar" ? "بيعرض مهارة" : "Offering a skill")}</span>
                <span className="chip">{t[l.commitment] ?? l.commitment}</span>
                <span className="text-xs text-ink-mute ms-auto">{timeAgo(l.created_at, lang)}</span>
              </div>
              <h2 className="mt-2 font-semibold text-lg">{l.headline}</h2>
              <p className="text-sm text-ink-soft mt-1 whitespace-pre-line">{l.pitch}</p>
              {l.skills?.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">{l.skills.map((s: string) => <span key={s} className="chip">{s}</span>)}</div>
              )}
            </article>
          ))}
        </div>
        <aside>
          <div className="card p-5">
            <h2 className="font-semibold mb-2">{lang === "ar" ? "اعرض نفسك" : "Offer yourself"}</h2>
            {user ? (
              <form action={createListing} className="space-y-3">
                <div>
                  <label className="label" htmlFor="headline">{lang === "ar" ? "عنوان" : "Headline"}</label>
                  <input id="headline" name="headline" required minLength={10} className="field" placeholder={lang === "ar" ? "مثال: مطور React بدوّر على مشروع جد" : "e.g. React developer looking for a serious project"} />
                </div>
                <div>
                  <label className="label" htmlFor="pitch">{lang === "ar" ? "تفاصيل" : "Pitch"}</label>
                  <textarea id="pitch" name="pitch" rows={4} required className="field" />
                </div>
                <div>
                  <label className="label" htmlFor="intent">{lang === "ar" ? "نية" : "Intent"}</label>
                  <select id="intent" name="intent" className="field">
                    <option value="find_team">{lang === "ar" ? "بدوّر على فريق" : "Looking for a team"}</option>
                    <option value="join_project">{lang === "ar" ? "عايز أنضم لمشروع" : "Wants to join a project"}</option>
                    <option value="offer_skill">{lang === "ar" ? "بيعرض مهارة" : "Offering a skill"}</option>
                  </select>
                </div>
                <div>
                  <label className="label" htmlFor="commitment">{t.commitment}</label>
                  <select id="commitment" name="commitment" className="field">
                    {["few_hours_week", "part_time", "full_time", "flexible"].map((c) => <option key={c} value={c}>{t[c]}</option>)}
                  </select>
                </div>
                <button className="btn btn-primary w-full">{t.save}</button>
              </form>
            ) : (
              <Link href={lp(lang, "/login")} className="btn btn-primary w-full">{t.login}</Link>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
