import Link from "next/link";
import { redirect } from "next/navigation";
import { getDict, lp, type Locale } from "../../../lib/i18n";
import { currentUser } from "../../../lib/auth";
import { q, one } from "../../../lib/db";
import { formatDate } from "../../../lib/text";
import { convertIdea, publishProject, unpublishProject, withdrawApplication } from "../../../lib/actions";

export const dynamic = "force-dynamic";

export default async function Dashboard({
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
  if (!user) redirect(`/login`);
  if (!user.is_complete) {
    // Being accepted onto a team outranks a profile form: members get their dashboard.
    const member = await one(`select 1 from project_members where profile_id = $1 limit 1`, [user.id]);
    if (!member) redirect(`/onboarding`);
  }

  const projects = await q<any>(
    `select p.*, (select count(*)::int from applications a join opportunities o on o.id = a.opportunity_id where o.project_id = p.id and a.status='submitted') as pending,
            (select count(*)::int from opportunities o where o.project_id = p.id and o.status='open') as open_roles
       from projects p where p.owner_id = $1 order by p.updated_at desc`,
    [user.id]
  );
  const applications = await q<any>(
    `select a.*, o.role_title, o.compensation, p.name as project_name, p.slug, p.kind
       from applications a join opportunities o on o.id = a.opportunity_id join projects p on p.id = o.project_id
      where a.applicant_id = $1 order by a.created_at desc limit 20`,
    [user.id]
  );
  const invitations = await q<any>(
    `select i.*, p.name as project_name, p.slug, p.kind, pr.handle as inviter from invitations i
       join projects p on p.id = i.project_id join profiles pr on pr.id = i.inviter_id
      where i.invitee_id = $1 and i.status = 'pending'`,
    [user.id]
  );
  const segment = (kind: string) =>
    kind === "open_source" ? "open-source" : kind === "startup" ? "startups" : kind === "idea" ? "ideas" : "projects";

  return (
    <div className="container-page py-10">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{t.dashboard}</h1>
          <p className="text-sm text-ink-soft">
            {lang === "ar" ? "اللي محتاج منك قرار دلوقتي" : "What needs you now"}
          </p>
        </div>
        <Link href={lp(lang, "/projects/new")} className="btn btn-primary">{t.newProject}</Link>
      </header>

      {sp.error && <p className="mt-4 rounded-lg border border-danger/40 bg-danger/5 px-4 py-2 text-sm text-danger">{String(sp.error)}</p>}
      {sp.published && <p className="mt-4 rounded-lg border border-olive/40 bg-olive-soft px-4 py-2 text-sm text-olive">{lang === "ar" ? "المشروع اتنشر." : "Project published."}</p>}

      <section className="mt-8">
        <h2 className="text-lg font-semibold mb-3">{t.myProjects}</h2>
        {projects.length === 0 ? (
          <div className="card p-8 text-center">
            <p className="text-ink-soft">{lang === "ar" ? "لسه مفيش مشروع. ابدأ بواحد." : "No project yet. Start one."}</p>
            <Link href={lp(lang, "/projects/new")} className="btn btn-primary mt-4 inline-flex">{t.newProject}</Link>
          </div>
        ) : (
          <div className="space-y-3">
            {projects.map((p: any) => (
              <div key={p.id} className="card p-5 flex flex-wrap items-center gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Link href={lp(lang, `/${segment(p.kind)}/${p.slug}`)} className="font-semibold hover:text-clay-deep">{p.name}</Link>
                    <span className="chip">{t[p.kind] ?? p.kind}</span>
                    <span className="chip">{p.status === "published" ? (lang === "ar" ? "منشور" : "Published") : (lang === "ar" ? "مسودة" : "Draft")}</span>
                    {p.pending > 0 && <span className="chip border-clay/40 bg-clay/10 text-clay-deep">{p.pending} {lang === "ar" ? "طلب مستني" : "pending"}</span>}
                  </div>
                  <p className="text-xs text-ink-mute mt-1">
                    {p.open_roles} {t.openRoles} · {p.view_count} {t.views} · {formatDate(p.updated_at, lang)}
                  </p>
                </div>
                <div className="ms-auto flex flex-wrap gap-2">
                  {p.status === "draft" ? (
                    <form action={publishProject}>
                      <input type="hidden" name="id" value={p.id} />
                      <button className="btn btn-primary text-sm">{t.publish}</button>
                    </form>
                  ) : (
                    <form action={unpublishProject}>
                      <input type="hidden" name="id" value={p.id} />
                      <button className="btn btn-ghost text-sm">{t.unpublish}</button>
                    </form>
                  )}
                  {p.kind === "idea" && (
                    <form action={convertIdea}>
                      <input type="hidden" name="id" value={p.id} />
                      <button className="btn btn-ghost text-sm">{lang === "ar" ? "حوّلها لمشروع" : "Convert to project"}</button>
                    </form>
                  )}
                  <Link href={lp(lang, `/projects/${p.id}/edit`)} className="btn btn-ghost text-sm">{t.edit}</Link>
                  <Link href={lp(lang, `/projects/${p.id}/opportunities`)} className="btn btn-ghost text-sm">{t.opportunities}</Link>
                  {p.pending > 0 && (
                    <Link href={lp(lang, `/projects/${p.id}/applications`)} className="btn btn-primary text-sm">{t.reviewApplications}</Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-semibold mb-3">{t.myApplications}</h2>
        {applications.length === 0 ? (
          <p className="text-sm text-ink-mute">{lang === "ar" ? "مفيش طلبات لسه." : "No applications yet."}</p>
        ) : (
          <div className="space-y-2">
            {applications.map((a: any) => (
              <div key={a.id} className="card p-4 flex flex-wrap items-center gap-3 text-sm">
                <Link href={lp(lang, `/${segment(a.kind)}/${a.slug}`)} className="font-semibold hover:text-clay-deep">{a.project_name}</Link>
                <span className="text-ink-mute">{a.role_title}</span>
                <span className="ms-2 flex items-center gap-1.5" aria-label={t[a.status] ?? a.status}>
                  {[
                    ["submitted", lang === "ar" ? "قدّمت" : "Applied"],
                    ["review", lang === "ar" ? "قيد المراجعة" : "In review"],
                    ["decided", lang === "ar" ? "القرار" : "Decision"],
                  ].map(([step, label], i) => {
                    const done = a.status === "accepted" || a.status === "rejected" ? true : a.status === "withdrawn" ? i === 0 : i === 0;
                    const current = a.status === "submitted" && i === 1;
                    return (
                      <span key={step} className="flex items-center gap-1.5">
                        <span
                          className={
                            "h-2 w-2 rounded-full " +
                            (a.status === "accepted" && i === 2
                              ? "bg-olive"
                              : a.status === "rejected" && i === 2
                                ? "bg-danger"
                                : done && !current
                                  ? "bg-ink"
                                  : current
                                    ? "bg-clay"
                                    : "bg-line")
                          }
                        />
                        <span className={"text-[10.5px] " + (current ? "text-clay-deep font-semibold" : "text-ink-mute")}>{label}</span>
                        {i < 2 && <span className="h-px w-4 bg-line" aria-hidden />}
                      </span>
                    );
                  })}
                </span>
                <span className={`chip ${a.status === "accepted" ? "border-olive/40 bg-olive-soft text-olive" : a.status === "rejected" ? "border-danger/30 text-danger" : ""}`}>
                  {t[a.status] ?? a.status}
                </span>
                <span className="ms-auto text-xs text-ink-mute">{formatDate(a.created_at, lang)}</span>
                {a.status === "submitted" && (
                  <form action={withdrawApplication}>
                    <input type="hidden" name="id" value={a.id} />
                    <button className="btn btn-ghost text-xs">{t.withdraw}</button>
                  </form>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {invitations.length > 0 && (
        <section className="mt-10">
          <h2 className="text-lg font-semibold mb-3">{t.myInvitations}</h2>
          <div className="space-y-2">
            {invitations.map((i: any) => (
              <div key={i.id} className="card p-4 text-sm">
                <span className="font-semibold">{i.project_name}</span> · {i.role_title ?? ""} · @{i.inviter}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
