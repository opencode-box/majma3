import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getDict, lp, type Locale } from "../../../lib/i18n";
import { currentUser } from "../../../lib/auth";
import { q } from "../../../lib/db";
import { timeAgo } from "../../../lib/text";
import { decideReport } from "../../../lib/actions";

export const dynamic = "force-dynamic";

const REASONS: Record<string, [string, string]> = {
  spam: ["سبام", "Spam"],
  misleading: ["معلومات مضللة", "Misleading"],
  ownership: ["مش ملكه", "Not their work"],
  other: ["حاجة تانية", "Other"],
};

const SEGMENT: Record<string, string> = {
  project: "projects",
  idea: "ideas",
  open_source: "open-source",
  startup: "startups",
};

export default async function Admin({
  params,
  searchParams,
}: {
  params: Promise<{ lang: Locale }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { lang } = await params;
  const sp = await searchParams;
  const t = getDict(lang);
  const me = await currentUser();
  if (!me) redirect("/login");
  if (me.role !== "admin" && me.role !== "moderator") notFound();

  const open = await q<any>(
    `select r.*, pr.handle as reporter,
            p.slug as project_slug, p.name as project_name, p.kind as project_kind,
            pp.handle as subject_handle
       from reports r
       join profiles pr on pr.id = r.reporter_id
       left join projects p on r.subject_type = 'project' and p.id::text = r.subject_id
       left join profiles pp on r.subject_type = 'profile' and pp.id::text = r.subject_id
      where r.status = 'open'
      order by r.created_at asc`
  );
  const handled = await q<any>(
    `select r.*, pr.handle as reporter, h.handle as handler,
            p.slug as project_slug, p.name as project_name, p.kind as project_kind
       from reports r
       join profiles pr on pr.id = r.reporter_id
       left join profiles h on h.id = r.handled_by
       left join projects p on r.subject_type = 'project' and p.id::text = r.subject_id
      where r.status <> 'open'
      order by r.handled_at desc nulls last
      limit 10`
  );

  const subjectLink = (r: any) =>
    r.project_slug ? lp(lang, `/${SEGMENT[r.project_kind] ?? "projects"}/${r.project_slug}`) : r.subject_handle ? lp(lang, `/u/${r.subject_handle}`) : null;
  const subjectLabel = (r: any) => r.project_name ?? (r.subject_handle ? `@${r.subject_handle}` : r.subject_id);
  const reasonLabel = (r: any) => (REASONS[r.reason] ?? [r.reason, r.reason])[lang === "ar" ? 0 : 1];

  return (
    <div className="container-page py-10 max-w-3xl">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{t.admin}</h1>
          <p className="text-sm text-ink-soft">{lang === "ar" ? "البلاغات اللي مستنية قرار" : "Reports waiting on a decision"}</p>
        </div>
        <span className="chip">{lang === "ar" ? `${open.length} مفتوح` : `${open.length} open`}</span>
      </header>

      {sp.done === "1" && (
        <div role="status" className="mt-5 flex items-start gap-3 rounded-lg border border-olive/45 bg-olive/8 px-4 py-3">
          <span aria-hidden className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-olive text-[11px] font-bold text-white">✓</span>
          <p className="text-sm text-ink">
            <span className="font-semibold">{lang === "ar" ? "اتقفل البلاغ." : "Report closed."}</span>{" "}
            {lang === "ar" ? "خرج من القائمة، وهتلاقيه تحت في اللي اتقفل قريب." : "It left the queue and sits below under recently closed."}
          </p>
        </div>
      )}

      <div className="mt-6 space-y-3">
        {open.length === 0 && (
          <p className="rounded-lg border border-line bg-paper-2/50 px-4 py-6 text-center text-sm text-ink-soft">
            {lang === "ar" ? "مفيش بلاغات مفتوحة دلوقتي." : "No open reports right now."}
          </p>
        )}
        {open.map((r: any) => (
          <div key={r.id} className="card p-5">
            <div className="flex flex-wrap items-center gap-2">
              {subjectLink(r) ? (
                <Link href={subjectLink(r)!} className="font-semibold hover:text-clay-deep">{subjectLabel(r)}</Link>
              ) : (
                <span className="font-semibold">{subjectLabel(r)}</span>
              )}
              <span className="chip">{r.subject_type === "project" ? (lang === "ar" ? "مشروع" : "Project") : r.subject_type}</span>
              <span className="chip border-danger/30 text-danger">{reasonLabel(r)}</span>
              <span className="text-xs text-ink-mute ms-auto">{timeAgo(r.created_at, lang)}</span>
            </div>
            <p className="mt-2 text-sm text-ink-soft">
              {lang === "ar" ? "بلّغ عنه " : "Reported by "}
              <Link href={lp(lang, `/u/${r.reporter}`)} className="font-semibold text-ink hover:text-clay-deep" dir="ltr">@{r.reporter}</Link>
            </p>
            {r.details && (
              <p className="mt-3 text-[0.95rem] leading-relaxed whitespace-pre-line border-s-2 border-line ps-3">{r.details}</p>
            )}
            <div className="mt-4 flex flex-wrap gap-2">
              <form action={decideReport}>
                <input type="hidden" name="id" value={r.id} />
                <input type="hidden" name="decision" value="actioned" />
                <button className="btn btn-primary text-sm">{lang === "ar" ? "اتحل" : "Actioned"}</button>
              </form>
              <form action={decideReport}>
                <input type="hidden" name="id" value={r.id} />
                <input type="hidden" name="decision" value="dismissed" />
                <button className="btn btn-ghost text-sm">{lang === "ar" ? "اتجاهل" : "Dismiss"}</button>
              </form>
            </div>
          </div>
        ))}
      </div>

      {handled.length > 0 && (
        <section className="mt-10">
          <h2 className="text-lg font-semibold mb-3">{lang === "ar" ? "اتقفل قريب" : "Recently closed"}</h2>
          <div className="space-y-2">
            {handled.map((r: any) => (
              <div key={r.id} className="card p-4 text-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold">{subjectLabel(r)}</span>
                  <span className={`chip ${r.status === "actioned" ? "border-olive/40 bg-olive-soft text-olive" : ""}`}>
                    {r.status === "actioned" ? (lang === "ar" ? "اتحل" : "Actioned") : r.status === "dismissed" ? (lang === "ar" ? "اتجاهل" : "Dismissed") : r.status}
                  </span>
                  <span className="text-xs text-ink-mute">{reasonLabel(r)}</span>
                  <span className="text-xs text-ink-mute ms-auto">
                    {r.handler ? `${lang === "ar" ? "قفلها" : "closed by"} @${r.handler}` : ""} {r.handled_at ? `· ${timeAgo(r.handled_at, lang)}` : ""}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
