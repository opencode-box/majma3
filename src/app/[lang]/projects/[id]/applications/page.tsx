import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getDict, lp, type Locale } from "../../../../../lib/i18n";
import { currentUser } from "../../../../../lib/auth";
import { projectById } from "../../../../../lib/data";
import { q } from "../../../../../lib/db";
import { timeAgo } from "../../../../../lib/text";
import { decideApplication, removeMember, updateMemberRole } from "../../../../../lib/actions";

export const dynamic = "force-dynamic";

export default async function Applications({
  params,
}: {
  params: Promise<{ lang: Locale; id: string }>;
}) {
  const { lang, id } = await params;
  const t = getDict(lang);
  const user = await currentUser();
  if (!user) redirect(`/login`);
  const p = await projectById(id);
  if (!p) notFound();
  if (p.owner_id !== user.id) notFound();
  const apps = await q<any>(
    `select a.*, o.role_title, o.compensation, pr.handle, pr.display_name, pr.headline, pr.bio,
            coalesce((select json_agg(tg.name_ar) from profile_tags pt join tags tg on tg.id = pt.tag_id where pt.profile_id = pr.id), '[]') as skills
       from applications a join opportunities o on o.id = a.opportunity_id join profiles pr on pr.id = a.applicant_id
      where o.project_id = $1 and a.status = 'submitted' order by a.created_at desc`,
    [id]
  );
  const members = await q<any>(
    `select m.*, pr.handle, pr.display_name from project_members m join profiles pr on pr.id = m.profile_id where m.project_id = $1`,
    [id]
  );
  return (
    <div className="container-page py-10 max-w-3xl">
      <h1 className="text-2xl font-bold">{t.reviewApplications}: {p.name}</h1>
      <div className="mt-6 space-y-3">
        {apps.length === 0 && <p className="text-sm text-ink-mute">{t.noApplications}</p>}
        {apps.map((a: any) => (
          <div key={a.id} className="card p-5">
            <div className="flex flex-wrap items-center gap-2">
              <Link href={lp(lang, `/u/${a.handle}`)} className="font-semibold hover:text-clay-deep">{a.display_name || `@${a.handle}`}</Link>
              <span className="chip">{a.role_title}</span>
              <span className={`chip ${a.compensation === "unpaid" ? "border-gold/50 bg-gold/10" : ""}`}>{t[a.compensation] ?? a.compensation}</span>
              <span className="text-xs text-ink-mute ms-auto">{timeAgo(a.created_at, lang)}</span>
            </div>
            {a.headline && <p className="text-sm text-ink-soft mt-1">{a.headline}</p>}
            {a.skills?.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {a.skills.slice(0, 8).map((s: string) => <span key={s} className="chip">{s}</span>)}
              </div>
            )}
            <p className="mt-3 text-[0.95rem] leading-relaxed whitespace-pre-line border-s-2 border-line ps-3">{a.message}</p>
            <div className="mt-4 flex gap-2">
              <form action={decideApplication}>
                <input type="hidden" name="application_id" value={a.id} />
                <input type="hidden" name="decision" value="accept" />
                <button className="btn btn-primary text-sm">{t.accept}</button>
              </form>
              <form action={decideApplication}>
                <input type="hidden" name="application_id" value={a.id} />
                <input type="hidden" name="decision" value="reject" />
                <button className="btn btn-ghost text-sm">{t.reject}</button>
              </form>
            </div>
          </div>
        ))}
      </div>

      <h2 className="text-lg font-semibold mt-10 mb-3">{t.team}</h2>
      <div className="space-y-2">
        {members.map((m: any) => (
          <div key={m.profile_id} className="card p-4 flex items-center gap-3 text-sm">
            <Link href={lp(lang, `/u/${m.handle}`)} className="font-semibold hover:text-clay-deep">{m.display_name || `@${m.handle}`}</Link>
            <span className="chip">{m.role === "owner" ? (lang === "ar" ? "صاحب المشروع" : "Owner") : m.role_title || (lang === "ar" ? "عضو" : "Member")}</span>
            {m.role === "member" && (
              <div className="ms-auto flex items-center gap-2">
                <form action={updateMemberRole} className="flex items-center gap-1">
                  <input type="hidden" name="project_id" value={id} />
                  <input type="hidden" name="profile_id" value={m.profile_id} />
                  <input name="role_title" defaultValue={m.role_title ?? ""} placeholder={lang === "ar" ? "اسم الدور" : "Role title"} className="field text-xs w-40 py-1" />
                  <button className="btn btn-ghost text-xs">{lang === "ar" ? "حدّث الدور" : "Update role"}</button>
                </form>
                <form action={removeMember}>
                  <input type="hidden" name="project_id" value={id} />
                  <input type="hidden" name="profile_id" value={m.profile_id} />
                  <button className="btn btn-ghost text-xs">{lang === "ar" ? "شيله" : "Remove"}</button>
                </form>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
