import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getDict, lp, type Locale } from "../../../../lib/i18n";
import { q, one } from "../../../../lib/db";
import { currentUser } from "../../../../lib/auth";
import { ProjectCard } from "../../../../components/project-card";
import { invitePerson, signOut } from "../../../../lib/actions";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ handle: string }> }): Promise<Metadata> {
  const { handle } = await params;
  const p = await one<any>(`select display_name, handle, headline, bio from profiles where handle = $1 and status = 'active'`, [handle]);
  if (!p) return { title: "بروفايل غير موجود" };
  return {
    title: `${p.display_name || p.handle} — ${p.headline || "على مَجمَع"}`,
    description: (p.bio || p.headline || "").slice(0, 160),
    alternates: { canonical: `/u/${p.handle}` },
  };
}

export default async function Profile({
  params,
  searchParams,
}: {
  params: Promise<{ lang: Locale; handle: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { lang, handle } = await params;
  const sp = await searchParams;
  const t = getDict(lang);
  const profile = await one<any>(`select * from profiles where handle = $1 and status = 'active'`, [handle]);
  if (!profile) notFound();
  const skills = await q<any>(
    `select tg.slug, tg.name_ar, tg.name_en from profile_tags pt join tags tg on tg.id = pt.tag_id where pt.profile_id = $1`,
    [profile.id]
  );
  const projects = await q<any>(
    `select p.id, p.slug, p.name, p.tagline, p.kind, p.stage, p.status, p.published_at, p.owner_handle, p.category_name_ar, p.category_name_en, p.open_roles
       from (
         select p.*, pr.handle as owner_handle, c.name_ar as category_name_ar, c.name_en as category_name_en,
                (select count(*)::int from opportunities o where o.project_id = p.id and o.status='open') as open_roles
           from projects p join profiles pr on pr.id = p.owner_id left join categories c on c.id = p.category_id
       ) p
      where p.status = 'published'
        and (p.owner_id = $1 or exists (select 1 from project_members m where m.project_id = p.id and m.profile_id = $1))
      order by p.published_at desc`,
    [profile.id]
  );
  const me = await currentUser();
  const error = typeof sp.error === "string" ? sp.error : "";
  const canInvite = !!me && me.id !== profile.id;
  const ownedPublished = canInvite
    ? await one<{ n: number }>(`select count(*)::int n from projects where owner_id = $1 and status = 'published'`, [me!.id])
    : null;
  const myProjects = canInvite
    ? await q<any>(
        `select p.id, p.name from projects p
          where p.owner_id = $1 and p.status = 'published'
            and not exists (select 1 from project_members m where m.project_id = p.id and m.profile_id = $2)
            and not exists (select 1 from invitations i where i.project_id = p.id and i.invitee_id = $2 and i.status = 'pending')
          order by p.updated_at desc`,
        [me!.id, profile.id]
      )
    : [];
  return (
    <div className="container-page py-10 max-w-4xl">
      {sp.invited === "1" && (
        <div role="status" className="mb-6 flex items-start gap-3 rounded-lg border border-olive/45 bg-olive/8 px-4 py-3">
          <span aria-hidden className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-olive text-[11px] font-bold text-white">✓</span>
          <p className="text-sm text-ink">
            <span className="font-semibold">{lang === "ar" ? "الدعوة اتبعتت." : "Invitation sent."}</span>{" "}
            {lang === "ar"
              ? "هتلاقيها في لوحته، وأول ما يرد هيوصلك إشعار."
              : "It is on their dashboard, and you get a notification when they answer."}
          </p>
        </div>
      )}
      {error && (
        <p className="mb-6 rounded-lg border border-danger/40 bg-danger/5 px-4 py-2 text-sm text-danger">{error}</p>
      )}
      <header className="border-b border-line pb-6">
        <div className="flex items-start gap-4 flex-wrap">
          <div>
            <h1 className="text-3xl font-bold">{profile.display_name || `@${profile.handle}`}</h1>
            <p className="text-ink-mute text-sm mt-1" dir="ltr">@{profile.handle}</p>
            {profile.headline && <p className="mt-3 text-lg text-ink-soft">{profile.headline}</p>}
            {profile.open_to_collab && <p className="mt-2 text-sm font-semibold text-olive">{t.openToCollab}</p>}
          </div>
          {me?.id === profile.id && (
            <Link href={lp(lang, "/onboarding")} className="btn btn-ghost text-sm ms-auto">{t.edit}</Link>
          )}
        </div>
        {profile.bio && <p className="mt-4 max-w-2xl text-[1.02rem] leading-[1.95] text-ink-soft whitespace-pre-line">{profile.bio}</p>}
        {skills.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {skills.map((s) => <span key={s.slug} className="chip">{lang === "ar" ? s.name_ar : s.name_en}</span>)}
          </div>
        )}
      </header>
      <section className="mt-8">
        <h2 className="text-lg font-semibold mb-3">{t.myProjects}</h2>
        {projects.length === 0 ? (
          <p className="text-sm text-ink-mute">{lang === "ar" ? "مفيش مشاريع منشورة لسه." : "No published projects yet."}</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {projects.map((p: any) => <ProjectCard key={p.id} p={p} locale={lang} t={t} />)}
          </div>
        )}
      </section>

      {canInvite && (ownedPublished?.n ?? 0) > 0 && (
        <section className="mt-10 card p-6">
          <h2 className="text-lg font-semibold">{lang === "ar" ? "اعزمه على مشروع" : "Invite to a project"}</h2>
          {myProjects.length === 0 ? (
            <p className="mt-2 text-sm text-ink-soft">
              {lang === "ar"
                ? "مفيش مشروع متاح تدعوه عليه دلوقتي: هو عضو في مشاريعك، أو عنده دعوة مفتوحة عندك."
                : "No project to invite them to right now: they are on your projects already, or have an open invitation."}
            </p>
          ) : (
            <form action={invitePerson} className="mt-4 space-y-3">
              <input type="hidden" name="invitee_id" value={profile.id} />
              <input type="hidden" name="back" value={lp(lang, `/u/${profile.handle}`)} />
              <div>
                <label className="label" htmlFor="project_id">{t.chooseProject}</label>
                <select id="project_id" name="project_id" required className="field">
                  {myProjects.map((p: any) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label" htmlFor="role_title">{t.roleTitle}</label>
                <input id="role_title" name="role_title" maxLength={80} className="field" placeholder={lang === "ar" ? "مثال: مطوّر واجهة" : "e.g. Frontend developer"} />
              </div>
              <div>
                <label className="label" htmlFor="invite_message">{t.message}</label>
                <textarea id="invite_message" name="message" rows={3} maxLength={500} className="field" placeholder={lang === "ar" ? "سطر واحد يقول ليه عايزه معاك." : "One line on why you want them."} />
              </div>
              <button className="btn btn-primary text-sm">{t.invite}</button>
            </form>
          )}
        </section>
      )}

      {me?.id === profile.id && (
        <section className="mt-10 rounded-2xl bg-[#fffdf9] ring-1 ring-black/[0.05] overflow-hidden">
          {[
            [lp(lang, "/dashboard"), lang === "ar" ? "لوحتي" : "Dashboard"],
            [lp(lang, "/notifications"), t.notifications],
            [lp(lang, "/onboarding"), lang === "ar" ? "تعديل البروفايل" : "Edit profile"],
            [lp(lang, "/collaboration"), lang === "ar" ? "عروض التعاون" : "Collaboration"],
          ].map(([href, label]) => (
            <Link key={href as string} href={href as string} className="flex items-center justify-between border-b border-line/70 px-5 py-3.5 text-sm hover:bg-paper-2/60">
              <span>{label as string}</span>
              <span aria-hidden className="text-ink-mute">‹</span>
            </Link>
          ))}
          <form action={signOut}>
            <button className="w-full px-5 py-3.5 text-start text-sm font-semibold text-danger hover:bg-danger/5">
              {t.logout}
            </button>
          </form>
        </section>
      )}
    </div>
  );
}
