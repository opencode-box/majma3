import Link from "next/link";
import { lp, getDict, type Locale } from "@/lib/i18n";
import { q, one } from "@/lib/db";
import { CoverArt } from "@/components/cover-art";
import { timeAgo } from "@/lib/text";

export const dynamic = "force-dynamic";

const KIND_LABEL: Record<string, [string, string]> = {
  project: ["مشروع", "Project"],
  idea: ["فكرة", "Idea"],
  open_source: ["مفتوح المصدر", "Open source"],
  startup: ["ستارت أب", "Startup"],
};
const SEGMENT: Record<string, string> = {
  project: "projects",
  idea: "ideas",
  open_source: "open-source",
  startup: "startups",
};
const STAGE: Record<string, [string, string]> = {
  idea: ["فكرة", "Idea"],
  prototype: ["نموذج أولي", "Prototype"],
  mvp: ["نسخة أولى", "MVP"],
  launched: ["متاح", "Launched"],
  growing: ["بينمو", "Growing"],
};

export default async function Home({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params;
  const t = getDict(lang);
  const isAr = lang === "ar";
  const [projects, counts] = await Promise.all([
    q<any>(
      `select p.id, p.slug, p.name, p.tagline, p.kind, p.stage, p.published_at, p.view_count,
              pr.handle as owner_handle,
              (select count(*)::int from opportunities o where o.project_id = p.id and o.status = 'open') as open_roles,
              (select count(*)::int from project_members m where m.project_id = p.id) as members
         from projects p join profiles pr on pr.id = p.owner_id
        where p.status = 'published'
        order by (select count(*) from opportunities o where o.project_id = p.id and o.status = 'open') desc, p.published_at desc nulls last limit 6`
    ),
    one<any>(
      `select (select count(*)::int from projects where status='published') as projects,
              (select count(*)::int from opportunities where status='open') as roles,
              (select count(*)::int from projects where status='published' and kind='open_source') as oss,
              (select count(*)::int from projects where status='published' and kind='idea') as ideas,
              (select count(*)::int from profiles where status='active') as people`
    ),
  ]);

  return (
    <div>
      <section className="bg-[#f6f3ec]">
        <div className="container-page pt-10 pb-8 lg:pt-16 lg:pb-12 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,560px)] lg:items-center">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-[11.5px] font-semibold text-ink-soft ring-1 ring-black/[0.06]">
              <span className="h-1.5 w-1.5 rounded-full bg-clay" aria-hidden />
              {isAr ? "مجتمع عربي للمشاريع" : "An Arabic community for projects"}
            </span>
            <h1 className="display mt-5 max-w-[15ch] text-[clamp(2.25rem,4vw,3.5rem)] leading-[1.12]">
              {isAr ? (
                <>
                  المشروع <span className="text-clay">هو البطل</span>، مش البروفايل.
                </>
              ) : (
                <>
                  The project <span className="text-clay">is the star</span>, not the profile.
                </>
              )}
            </h1>
            <p className="mt-4 max-w-[46ch] text-[0.98rem] leading-[1.85] text-ink-soft">
              {isAr
                ? "اعرض اللي بتبنيه، قول محتاج إيه بالظبط، ولاقي اللي يكمّله."
                : "Show what you are building, say exactly what it needs, and find who completes it."}
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link href={lp(lang, "/explore")} className="inline-flex h-12 items-center justify-center rounded-full bg-clay px-7 text-[15px] font-bold text-[#180a05] shadow-[0_10px_24px_-12px_rgba(255,74,28,0.7)] transition hover:bg-[#e63f12] active:translate-y-px">
                {isAr ? "استكشف المشاريع" : "Explore projects"}
              </Link>
              <Link href={lp(lang, "/projects/new")} className="inline-flex h-12 items-center justify-center rounded-full bg-white px-6 text-[15px] font-semibold text-ink ring-1 ring-black/[0.08] transition hover:ring-black/25">
                {isAr ? "أضف مشروعك" : "Add your project"}
              </Link>
            </div>
            <p className="mt-4 text-[12.5px] text-ink-mute">
              {isAr ? "مجاني بالكامل في النسخة الأولى · بدون بطاقة" : "Free in v1 · no card"}
            </p>
          </div>
          <div className="relative overflow-hidden rounded-[26px] bg-ink shadow-[0_2px_6px_rgba(12,12,12,0.08),0_28px_60px_-30px_rgba(12,12,12,0.6)]">
            <CoverArt slug={projects[0]?.slug ?? "devflow"} hasOpenRole className="h-[300px] w-full lg:h-[400px]" />
            <div className="pointer-events-none absolute inset-0 grid place-items-start pt-6 sm:place-items-center sm:pt-0">
              <div className="w-[86%] overflow-hidden rounded-xl bg-[#141414] sm:w-[74%] shadow-[0_20px_50px_-20px_rgba(0,0,0,0.9)] ring-1 ring-white/10">
                <div className="flex items-center gap-1.5 border-b border-white/10 px-3 py-2">
                  <span className="h-2 w-2 rounded-full bg-white/25" />
                  <span className="h-2 w-2 rounded-full bg-white/25" />
                  <span className="h-2 w-2 rounded-full bg-white/25" />
                  <span dir="ltr" className="ms-2 font-mono text-[9px] text-white/40">app.devflow.io/workspace</span>
                </div>
                <div className="grid grid-cols-[54px_1fr] gap-2 p-3">
                  <div className="space-y-1.5">
                    {[70, 100, 85, 60].map((w, i) => (
                      <div key={i} className="h-1.5 rounded bg-white/10" style={{ width: `${w}%` }} />
                    ))}
                  </div>
                  <div dir="ltr" className="space-y-1 font-mono text-[8.5px] leading-relaxed text-white/55">
                    <div><span className="text-[#ff8a65]">runtime</span>: node@22</div>
                    <div><span className="text-[#ff8a65]">services</span>:</div>
                    <div className="ps-2"><span className="text-[#9ccc65]">postgres:17</span></div>
                    <div className="ps-2"><span className="text-[#9ccc65]">redis:7</span></div>
                    <div className="text-white/30">// booted in 0.8s</div>
                  </div>
                </div>
              </div>
            </div>
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent p-5">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="text-[11px] text-white/60">{isAr ? "أحدث مشروع منشور" : "Latest published project"}</p>
                  <p className="mt-1 text-lg font-bold text-white">{projects[0]?.name ?? "DevFlow"}</p>
                  <p className="text-[12.5px] text-white/70 line-clamp-1">{projects[0]?.tagline ?? ""}</p>
                </div>
                <Link href={lp(lang, `/${SEGMENT[projects[0]?.kind ?? "project"]}/${projects[0]?.slug ?? ""}`)} className="shrink-0 rounded-full bg-white/95 px-4 py-2 text-[12.5px] font-bold text-ink">
                  {isAr ? "افتح" : "Open"}
                </Link>
              </div>
            </div>
          </div>
        </div>
        <div className="container-page">
          <div className="grid grid-cols-2 gap-3 pb-8 sm:grid-cols-4">
            {[
              [counts?.projects ?? 0, isAr ? "مشروع منشور" : "published"],
              [counts?.roles ?? 0, isAr ? "فرصة مفتوحة" : "open roles"],
              [counts?.oss ?? 0, isAr ? "مفتوح المصدر" : "open source"],
              [counts?.ideas ?? 0, isAr ? "فكرة تنتظر رأيك" : "ideas"],
            ].map(([n, label], i) => (
              <div key={i} className="rounded-2xl bg-white px-4 py-3 ring-1 ring-black/[0.05]">
                <b className="block font-display text-xl font-extrabold">{Number(n).toLocaleString(isAr ? "ar-EG" : "en-GB")}</b>
                <span className="text-[11.5px] text-ink-mute">{label as string}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-10">
        <div className="flex flex-wrap gap-2">
          {[
            ["", isAr ? "الكل" : "All"],
            ["project", isAr ? "مشاريع" : "Projects"],
            ["idea", isAr ? "أفكار" : "Ideas"],
            ["open_source", isAr ? "مفتوح المصدر" : "Open source"],
            ["startup", isAr ? "ستارت أب" : "Startups"],
          ].map(([k, label], i) => (
            <Link
              key={k || "all"}
              href={k ? `${lp(lang, "/explore")}?kind=${k}` : lp(lang, "/explore")}
              className={
                i === 0
                  ? "rounded-full bg-ink px-4 py-1.5 text-[13px] font-semibold text-white"
                  : "rounded-full bg-[#fffdf9] px-4 py-1.5 text-[13px] text-ink-soft ring-1 ring-black/[0.06] hover:ring-black/20"
              }
            >
              {label}
            </Link>
          ))}
        </div>
        <div className="mt-8 flex items-baseline justify-between gap-4">
          <h2 className="display text-2xl">{isAr ? "أحدث المشاريع" : "Latest projects"}</h2>
          <Link href={lp(lang, "/explore")} className="text-sm font-semibold text-clay-deep hover:underline">
            {t.explore} ←
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((p) => (
            <article key={p.id} className="flex flex-col overflow-hidden rounded-2xl bg-[#fffdf9] shadow-[0_1px_2px_rgba(12,12,12,0.05),0_12px_32px_-20px_rgba(12,12,12,0.45)] ring-1 ring-black/[0.04] transition-shadow duration-200 hover:shadow-[0_2px_4px_rgba(12,12,12,0.06),0_18px_40px_-20px_rgba(12,12,12,0.5)]">
              <Link href={lp(lang, `/${SEGMENT[p.kind]}/${p.slug}`)} className="block">
                <CoverArt slug={p.slug} hasOpenRole={p.open_roles > 0} className="h-44 w-full" />
              </Link>
              <div className="p-5 flex flex-col flex-1">
                <div className="flex items-center gap-2 text-[11px] text-ink-mute">
                  <span className="font-mono uppercase tracking-widest">{isAr ? KIND_LABEL[p.kind]?.[0] : KIND_LABEL[p.kind]?.[1]}</span>
                  <span aria-hidden>·</span>
                  <span>{isAr ? STAGE[p.stage]?.[0] : STAGE[p.stage]?.[1]}</span>
                  {p.open_roles > 0 && (
                    <span className="ms-auto font-semibold text-clay-deep">
                      {p.open_roles} {isAr ? "فرصة" : "open"}
                    </span>
                  )}
                </div>
                <h3 className="mt-2 text-xl font-bold leading-snug">
                  <Link href={lp(lang, `/${SEGMENT[p.kind]}/${p.slug}`)} className="hover:text-clay-deep">
                    {p.name}
                  </Link>
                </h3>
                <p className="mt-1 text-[0.95rem] leading-relaxed text-ink-soft line-clamp-2">{p.tagline}</p>
                <div className="mt-auto pt-4 flex items-center gap-2 text-[11.5px] text-ink-mute">
                  <span dir="ltr">@{p.owner_handle}</span>
                  <span aria-hidden>·</span>
                  <span>{p.members} {isAr ? "في الفريق" : "members"}</span>
                  <span className="ms-auto">{p.published_at ? timeAgo(p.published_at, lang) : ""}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y border-line bg-paper-2">
        <div className="container-page py-12 grid gap-8 sm:grid-cols-3">
          {[
            [isAr ? "صفحة لكل مشروع" : "A page per project", isAr ? "مشروع، فكرة، ريبو مفتوح المصدر، ستارت أب: كل واحد له صفحة بتقول محتاجة إيه بالظبط، وبأي مقابل." : "Project, idea, repo, startup: each page states exactly what it needs, and at what compensation."],
            [isAr ? "تعاون مش وظيفة" : "Collaboration, not a job", isAr ? "تطوع، حصة، أو مدفوع: كل فرصة بتعلن مقابلها من أول لحظة، مفيش كلام مخفي." : "Volunteer, equity or paid: every role states its compensation up front."],
            [isAr ? "عربي من الأول" : "Arabic first", isAr ? "البحث بيفهم الهمزات والتاء المربوطة، والصفحات بتظهر في بحث جوجل بالعربي." : "Search understands hamza and taa-marbuta forms, and pages are indexable in Arabic."],
          ].map(([title, body]) => (
            <div key={title as string}>
              <h2 className="display text-lg mb-1">{title}</h2>
              <p className="text-ink-soft text-[0.95rem] leading-relaxed">{body}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
