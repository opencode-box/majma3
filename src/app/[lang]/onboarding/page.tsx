import { getDict, type Locale } from "../../../lib/i18n";
import { currentUser } from "../../../lib/auth";
import { redirect } from "next/navigation";
import { q } from "../../../lib/db";
import { saveProfile } from "../../../lib/actions";

export const dynamic = "force-dynamic";

export default async function Onboarding({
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
  const skills = await q<any>(`select slug, name_ar, name_en from tags where kind in ('skill','interest') order by usage_count desc, name_ar limit 60`);
  const goals = [
    ["build", lang === "ar" ? "عندي فكرة وعايز أنفذها" : "I want to build"],
    ["project", lang === "ar" ? "عندي مشروع وعايز أكبره" : "I have a project"],
    ["contribute", lang === "ar" ? "عايز أشارك في مشاريع" : "I want to contribute"],
    ["team", lang === "ar" ? "عايز ألاقي ناس أشتغل معاها" : "I want to find a team"],
    ["discover", lang === "ar" ? "عايز أكتشف منتجات وأفكار" : "I want to discover"],
  ] as const;
  return (
    <div className="container-page py-10 max-w-2xl">
      <h1 className="text-2xl font-bold">{t.onboarding}</h1>
      <p className="text-ink-soft mt-1 text-sm">{lang === "ar" ? "دقيقتين وخلاص. البروفايل هنا مش سيرة ذاتية، هو دليل على شغل." : "Two minutes. A profile here is evidence of work, not a résumé."}</p>
      {sp.error && <p className="mt-4 rounded-lg border border-danger/40 bg-danger/5 px-4 py-2 text-sm text-danger">{String(sp.error)}</p>}
      <form action={saveProfile} className="mt-6 card p-6 space-y-5">
        <input type="hidden" name="lang" value={lang} />
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="handle">{t.handle}</label>
            <input id="handle" name="handle" defaultValue={user.handle} required pattern="[a-z0-9_]{3,30}" className="field" dir="ltr" />
            <p className="text-xs text-ink-mute mt-1">a-z0-9_ · 3–30</p>
          </div>
          <div>
            <label className="label" htmlFor="display_name">{t.displayName}</label>
            <input id="display_name" name="display_name" className="field" placeholder={lang === "ar" ? "اختياري" : "Optional"} />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="headline">{t.headline}</label>
          <input id="headline" name="headline" maxLength={120} className="field" placeholder={lang === "ar" ? "مثال: مطور ويب، بيشتغل على أدوات للمطورين" : "e.g. Web developer building dev tools"} />
        </div>
        <div>
          <label className="label" htmlFor="bio">{t.bio}</label>
          <textarea id="bio" name="bio" rows={4} minLength={40} maxLength={600} required className="field" placeholder={lang === "ar" ? "٤٠ حرف على الأقل: بتعمل إيه، واشتغلت على إيه." : "At least 40 characters: what you do and what you have built."} />
        </div>
        <fieldset>
          <legend className="label">{t.skills} / {t.interests}</legend>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-64 overflow-auto border border-line rounded-lg p-3">
            {skills.map((s: any) => (
              <label key={s.slug} className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="skills" value={s.slug} />
                {lang === "ar" ? s.name_ar : s.name_en}
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="label">{t.goals}</legend>
          <div className="flex flex-wrap gap-3">
            {goals.map(([v, label]) => (
              <label key={v} className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="goals" value={v} />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="open_to_collab" defaultChecked />
          {t.openToCollab}
        </label>
        <button className="btn btn-primary">{t.finish}</button>
      </form>
    </div>
  );
}
