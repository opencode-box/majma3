import Link from "next/link";
import { lp, type Locale } from "../../lib/i18n";
import { exploreProjects } from "../../lib/data";
import { ProjectCard } from "../../components/project-card";

export const dynamic = "force-dynamic";

export default async function Home({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params;
  const { getDict } = await import("../../lib/i18n");
  const t = getDict(lang);
  const { items } = await exploreProjects({ limit: 6, sort: "activity" });
  return (
    <div>
      <section className="container-page pt-14 pb-10">
        <p className="text-sm font-semibold text-clay-deep mb-3">{t.site} · {t.tagline}</p>
        <h1 className="text-4xl sm:text-5xl font-bold max-w-3xl leading-[1.25]">{t.heroTitle}</h1>
        <p className="mt-5 max-w-2xl text-lg text-ink-soft leading-[1.9]">{t.heroSub}</p>
        <div className="mt-7 flex flex-wrap items-center gap-3">
          <Link href={lp(lang, "/explore")} className="btn btn-primary">{t.explore}</Link>
          <Link href={lp(lang, "/projects/new")} className="btn btn-ghost">{t.newProject}</Link>
          <Link href={lp(lang, "/collaboration")} className="btn btn-ghost">{t.collaboration}</Link>
        </div>
      </section>

      <section className="border-y border-line bg-paper-2/60">
        <div className="container-page py-8 grid gap-6 sm:grid-cols-3">
          {[
            [lang === "ar" ? "صفحة لكل مشروع" : "A page per project", lang === "ar" ? "مشروع، فكرة، ريبو مفتوح المصدر، ستارت أب: كل واحد له صفحة بتقول محتاجة إيه بالظبط." : "Project, idea, open source repo, startup: each has a page that says exactly what it needs."],
            [lang === "ar" ? "تعاون مش وظيفة" : "Collaboration, not a job", lang === "ar" ? "تطوع، حصة، أو مدفوع: كل فرصة بتعلن مقابلها من أول لحظة، مفيش كلام مخفي." : "Volunteer, equity or paid: every role states its compensation up front."],
            [lang === "ar" ? "عربي من الأول" : "Arabic first", lang === "ar" ? "البحث بيفهم الهمزات والتاء المربوطة، والصفحات كلها بتظهر في بحث جوجل بالعربي." : "Search understands hamza and taa-marbuta forms, and pages are indexable in Arabic."],
          ].map(([title, body]) => (
            <div key={title as string}>
              <h2 className="text-lg font-semibold mb-1">{title}</h2>
              <p className="text-ink-soft text-[0.95rem] leading-relaxed">{body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-page py-12">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-semibold">{lang === "ar" ? "أحدث المشاريع" : "Latest projects"}</h2>
            <p className="text-ink-mute text-sm mt-1">
              {lang === "ar" ? "مشاريع توضيحية لحد ما تبدأ المشاريع الحقيقية" : "Example projects until the first real ones arrive"}
            </p>
          </div>
          <Link href={lp(lang, "/explore")} className="text-sm font-semibold text-clay-deep hover:underline">
            {t.explore} →
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((p) => (
            <ProjectCard key={p.id} p={p} locale={lang} t={t} />
          ))}
        </div>
      </section>
    </div>
  );
}
