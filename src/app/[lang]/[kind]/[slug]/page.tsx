import Link from "next/link";
import { notFound, permanentRedirect, redirect } from "next/navigation";
import type { Metadata } from "next";
import { getDict, lp, type Locale } from "../../../../lib/i18n";
import { currentUser } from "../../../../lib/auth";
import {
  myApplicationFor,
  projectActivity,
  projectBySlug,
  projectMembers,
  projectOpportunities,
  projectTags,
} from "../../../../lib/data";
import { one, q } from "../../../../lib/db";
import { formatDate, renderMarkdownLite, timeAgo } from "../../../../lib/text";
import { followProject, postUpdate, reportContent } from "../../../../lib/actions";

export const dynamic = "force-dynamic";

const SEGMENT_TO_KIND: Record<string, string> = {
  projects: "project",
  ideas: "idea",
  "open-source": "open_source",
  startups: "startup",
};
const KIND_TO_SEGMENT: Record<string, string> = {
  project: "projects",
  idea: "ideas",
  open_source: "open-source",
  startup: "startups",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: Locale; kind: string; slug: string }>;
}): Promise<Metadata> {
  const { lang, slug } = await params;
  const p = await projectBySlug(slug);
  if (!p) return { title: "مشروع غير موجود" };
  return {
    title: `${p.name} — ${p.tagline}`,
    description: p.tagline,
    alternates: { canonical: `/${KIND_TO_SEGMENT[p.kind] ?? "projects"}/${p.slug}` },
    openGraph: {
      title: p.name,
      description: p.tagline,
      type: "article",
      url: `/${KIND_TO_SEGMENT[p.kind] ?? "projects"}/${p.slug}`,
      images: [{ url: `/og?slug=${encodeURIComponent(p.slug)}`, width: 1200, height: 630 }],
    },
  };
}

export default async function ProjectPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: Locale; kind: string; slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { lang, kind, slug } = await params;
  const sp = await searchParams;
  const t = getDict(lang);
  const expectedKind = SEGMENT_TO_KIND[kind];
  if (!expectedKind) notFound();
  const p = await projectBySlug(slug);
  if (!p) {
    const hist = await one<{ project_id: string }>(`select project_id from project_slug_history where old_slug = $1`, [slug]);
    if (hist) {
      const moved = await one<{ slug: string; kind: string }>(`select slug, kind from projects where id = $1`, [hist.project_id]);
      if (moved) permanentRedirect(lp(lang, `/${KIND_TO_SEGMENT[moved.kind]}/${moved.slug}`));
    }
    notFound();
  }
  const user = await currentUser();
  const isMember = user
    ? !!(await one(`select 1 from project_members where project_id = $1 and profile_id = $2`, [p.id, user.id]))
    : false;
  const isOwner = user?.id === p.owner_id;
  if (p.status !== "published" && !isMember) notFound();
  if (expectedKind !== p.kind) redirect(`/${KIND_TO_SEGMENT[p.kind]}/${p.slug}`);

  const [tags, members, opportunities, activity] = await Promise.all([
    projectTags(p.id),
    projectMembers(p.id),
    projectOpportunities(p.id),
    projectActivity(p.id),
  ]);
  if (p.status === "published") {
    await q(`update projects set view_count = view_count + 1 where id = $1`, [p.id]);
  }
  const openOpps = opportunities.filter((o: any) => o.status === "open");
  const myApps: Record<string, any> = {};
  if (user) {
    for (const o of openOpps) {
      const a = await myApplicationFor(o.id, user.id);
      if (a) myApps[o.id] = a;
    }
  }
  const following = user
    ? !!(await one(`select 1 from project_followers where project_id = $1 and profile_id = $2`, [p.id, user.id]))
    : false;

  return (
    <div className="container-page py-10">
      {sp.reported && (
        <p className="mb-4 flex flex-wrap items-center gap-2 rounded-lg border border-olive/40 bg-olive-soft px-4 py-2 text-sm text-olive">
          <span>{lang === "ar" ? "وصلنا البلاغ، وهيتراجع من الإدارة." : "Report received, the team will review it."}</span>
          {(user?.role === "admin" || user?.role === "moderator") && (
            <Link href={lp(lang, "/admin")} className="font-semibold underline underline-offset-2">
              {lang === "ar" ? "افتح قائمة البلاغات" : "Open the report queue"}
            </Link>
          )}
        </p>
      )}
      <nav className="text-xs text-ink-mute mb-4 flex items-center gap-2">
        <Link href={lp(lang, "/explore")} className="hover:text-ink">{t.explore}</Link>
        <span aria-hidden>›</span>
        <span>{t[p.kind] ?? p.kind}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div>
          <header className="border-b border-line pb-6">
            <div className="flex items-center gap-2 flex-wrap mb-3">
              <span className="chip">{t[p.kind] ?? p.kind}</span>
              <span className="chip">{t[p.stage] ?? p.stage}</span>
              {p.is_example && <span className="chip border-gold/50 bg-gold/15 text-[#7a5510]">{lang === "ar" ? "مثال" : "Example"}</span>}
              {p.status !== "published" && (
                <span className="chip border-danger/40 text-danger">{lang === "ar" ? "مسودة" : "Draft"}</span>
              )}
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold leading-tight">{p.name}</h1>
            <p className="mt-3 text-lg text-ink-soft leading-relaxed">{p.tagline}</p>
            <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-ink-mute">
              <Link href={lp(lang, `/u/${p.owner_handle}`)} className="font-semibold text-ink hover:text-clay-deep">
                @{p.owner_handle}
              </Link>
              <span>{p.category_name_ar ? (lang === "ar" ? p.category_name_ar : p.category_name_en) : ""}</span>
              <span>{lang === "ar" ? `النوع: ${p.type_name_ar ?? ""}` : `Type: ${p.type_name_en ?? ""}`}</span>
              <span>{p.view_count} {t.views}</span>
              {p.published_at && <span>{formatDate(p.published_at, lang)}</span>}
            </div>
            {tags.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <Link key={tag.slug} href={`${lp(lang, "/explore")}?skill=${tag.slug}`} className="chip hover:border-clay/50">
                    {lang === "ar" ? tag.name_ar : tag.name_en}
                  </Link>
                ))}
              </div>
            )}
          </header>

          {openOpps.length > 0 && (
            <section className="mt-8" id="needs">
              <h2 className="text-xl font-semibold mb-3">{t.opportunities}</h2>
              <div className="space-y-3">
                {openOpps.map((o: any) => (
                  <div key={o.id} className="card p-5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-semibold">{o.role_title}</h3>
                      <span className="chip">{t[o.kind] ?? o.kind}</span>
                      <span className={`chip ${o.compensation === "unpaid" ? "border-gold/50 bg-gold/10" : "border-olive/40 bg-olive-soft text-olive"}`}>
                        {t[o.compensation] ?? o.compensation}
                        {o.compensation_details ? ` · ${o.compensation_details}` : ""}
                      </span>
                      <span className="chip">{t[o.commitment] ?? o.commitment}</span>
                    </div>
                    <p className="mt-2 text-ink-soft text-[0.95rem]">{o.description}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-ink-mute">
                      <span>{lang === "ar" ? `${o.positions_total - o.positions_filled} من ${o.positions_total} متاح` : `${o.positions_total - o.positions_filled} of ${o.positions_total} open`}</span>
                      <span>{o.application_count} {lang === "ar" ? "طلب" : "applications"}</span>
                    </div>
                    <div className="mt-4">
                      {myApps[o.id] ? (
                        <span className="chip border-olive/40 bg-olive-soft text-olive">
                          {myApps[o.id].status === "accepted"
                            ? lang === "ar" ? "انت في الفريق" : "You are on the team"
                            : t.applied}
                        </span>
                      ) : !user ? (
                        <Link href={lp(lang, "/login")} className="btn btn-ghost text-sm">{t.signInToApply}</Link>
                      ) : isMember ? (
                        <span className="text-sm text-ink-mute">{lang === "ar" ? "انت عضو في المشروع" : "You are a member"}</span>
                      ) : (
                        <Link href={lp(lang, `/opportunity/${o.id}`)} className="btn btn-primary text-sm">{t.apply}</Link>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="mt-8">
            <h2 className="text-xl font-semibold mb-3">{t.about}</h2>
            <div
              className="prose-majma3 max-w-[46rem] text-[1.02rem] leading-[1.95] space-y-4 [&_h2]:text-lg [&_h2]:font-semibold [&_h3]:font-semibold [&_ul]:list-disc [&_ul]:ps-6"
              dangerouslySetInnerHTML={{ __html: renderMarkdownLite(p.description) }}
            />
          </section>

          <section className="mt-10 border-t border-line pt-6">
            <h2 className="text-xl font-semibold mb-3">{t.updates}</h2>
            {isMember && (
              <form action={postUpdate} className="card p-4 space-y-2 mb-5">
                <input type="hidden" name="project_id" value={p.id} />
                <input name="title" required className="field" placeholder={lang === "ar" ? "عنوان التحديث" : "Update title"} />
                <textarea name="body" required rows={3} className="field" placeholder={lang === "ar" ? "إيه اللي اتغير؟" : "What changed?"} />
                <button className="btn btn-primary text-sm">{lang === "ar" ? "انشر التحديث" : "Post update"}</button>
              </form>
            )}
            {activity.length === 0 ? (
              <p className="text-ink-mute text-sm">{t.noUpdates}</p>
            ) : (
              <ol className="space-y-4">
                {activity.map((a: any, i: number) => (
                  <li key={`${a.kind}-${a.ref}-${i}`} className="flex gap-3">
                    <span className={`mt-2 h-2 w-2 shrink-0 rounded-full ${a.kind === "update" ? "bg-clay" : a.kind === "member" ? "bg-olive" : "bg-gold"}`} aria-hidden />
                    <div>
                      <p className="text-[0.95rem]">
                        {a.kind === "update" && (lang === "ar" ? `تحديث: ${a.label}` : `Update: ${a.label}`)}
                        {a.kind === "member" && (lang === "ar" ? `انضم ${a.handle} للفريق${a.label ? ` · ${a.label}` : ""}` : `${a.handle} joined the team${a.label ? ` · ${a.label}` : ""}`)}
                        {a.kind === "role" && (lang === "ar" ? `فتح فرصة: ${a.label}` : `Opened a role: ${a.label}`)}
                        {a.kind === "role_closed" && (lang === "ar" ? `الفرصة اكتملت: ${a.label}` : `Role filled: ${a.label}`)}
                      </p>
                      <p className="text-xs text-ink-mute">{timeAgo(a.at, lang)}</p>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>

        <aside className="space-y-4">
          <div className="card p-5">
            <h2 className="font-semibold mb-3">{t.team}</h2>
            <ul className="space-y-3">
              {members.map((m: any) => (
                <li key={m.id} className="flex items-start gap-2">
                  <span className="mt-1 h-2 w-2 rounded-full bg-clay shrink-0" aria-hidden />
                  <div>
                    <Link href={lp(lang, `/u/${m.handle}`)} className="font-semibold hover:text-clay-deep">
                      {m.display_name || `@${m.handle}`}
                    </Link>
                    <p className="text-xs text-ink-mute">
                      {m.role === "owner" ? (lang === "ar" ? "صاحب المشروع" : "Owner") : m.role_title || (lang === "ar" ? "عضو" : "Member")}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="card p-5 space-y-2 text-sm">
            {p.website_url && (
              <a href={p.website_url} rel="nofollow noopener" className="block hover:text-clay-deep" target="_blank">↗ {t.website}</a>
            )}
            {p.repo_url && (
              <a href={p.repo_url} rel="nofollow noopener" className="block hover:text-clay-deep" target="_blank">↗ {t.repo}</a>
            )}
            {p.license && <p className="text-ink-mute">{t.license}: {p.license}</p>}
          </div>

          <div className="card p-5 space-y-3">
            {user && (
              <form action={followProject}>
                <input type="hidden" name="id" value={p.id} />
                <button className="btn btn-ghost w-full text-sm">
                  {following ? (lang === "ar" ? "إلغاء المتابعة" : "Unfollow") : (lang === "ar" ? "متابعة المشروع" : "Follow project")}
                </button>
              </form>
            )}
            {isOwner && (
              <div className="space-y-2">
                <Link href={lp(lang, `/projects/${p.id}/edit`)} className="btn btn-ghost w-full text-sm">{t.edit}</Link>
                <Link href={lp(lang, `/projects/${p.id}/opportunities`)} className="btn btn-ghost w-full text-sm">{t.opportunities}</Link>
                <Link href={lp(lang, `/projects/${p.id}/applications`)} className="btn btn-primary w-full text-sm">{t.reviewApplications}</Link>
              </div>
            )}
            <details className="text-sm">
              <summary className="cursor-pointer text-ink-mute hover:text-ink">{t.report}</summary>
              <form action={reportContent} className="mt-2 space-y-2">
                <input type="hidden" name="subject_type" value="project" />
                <input type="hidden" name="subject_id" value={p.id} />
                <input type="hidden" name="back" value={`/${KIND_TO_SEGMENT[p.kind]}/${p.slug}`} />
                <select name="reason" className="field text-sm">
                  <option value="spam">{lang === "ar" ? "سبام" : "Spam"}</option>
                  <option value="misleading">{lang === "ar" ? "معلومات مضللة" : "Misleading"}</option>
                  <option value="ownership">{lang === "ar" ? "مش ملكه" : "Not their work"}</option>
                  <option value="other">{lang === "ar" ? "حاجة تانية" : "Other"}</option>
                </select>
                <textarea name="details" rows={2} className="field text-sm" placeholder={lang === "ar" ? "تفاصيل" : "Details"} />
                <button className="btn btn-ghost w-full text-sm">{t.report}</button>
              </form>
            </details>
          </div>
        </aside>
      </div>
    </div>
  );
}
