import { getDict, lp, type Locale } from "../../../../lib/i18n";
import { currentUser } from "../../../../lib/auth";
import { redirect } from "next/navigation";
import { one, q } from "../../../../lib/db";
import { saveProfile } from "../../../../lib/actions";
import { SettingsTabs } from "../../../../components/settings-tabs";

export const dynamic = "force-dynamic";

export default async function SettingsProfile({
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
  const p = await one<any>(`select handle, display_name, headline, bio, goals, open_to_collab from profiles where id = $1`, [user.id]);
  const mine = await q<any>(`select t.slug from profile_tags pt join tags t on t.id = pt.tag_id where pt.profile_id = $1`, [user.id]);
  const mineSet = new Set(mine.map((r: any) => r.slug));
  const skills = await q<any>(`select slug, name_ar, name_en from tags where kind in ('skill','interest') order by usage_count desc, name_ar limit 60`);
  const goals = [
    ["build", lang === "ar" ? "عندي فكرة وعايز أنفذها" : "I want to build"],
    ["project", lang === "ar" ? "عندي مشروع وعايز أكبره" : "I have a project"],
    ["contribute", lang === "ar" ? "عايز أشارك في مشاريع" : "I want to contribute"],
    ["team", lang === "ar" ? "عايز ألاقي ناس أشتغل معاها" : "I want to find a team"],
    ["discover", lang === "ar" ? "عايز أكتشف منتجات وأفكار" : "I want to discover"],
  ] as const;
  const myGoals = new Set((p?.goals ?? []) as string[]);
  const error = typeof sp.error === "string" ? sp.error : "";
  const saved = sp.saved === "1";
  return (
    <div className="container-page py-10 max-w-2xl">
      <h1 className="text-2xl font-bold">{lang === "ar" ? "الإعدادات" : "Settings"}</h1>
      <div className="mt-4"><SettingsTabs locale={lang} active="profile" /></div>
      {error && <p className="mt-4 rounded-lg border border-danger/40 bg-danger/5 px-4 py-2 text-sm text-danger">{error}</p>}
      {saved && (
        <div role="status" className="mt-5 flex items-start gap-3 rounded-lg border border-olive/45 bg-olive/8 px-4 py-3">
          <span aria-hidden className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-olive text-[11px] font-bold text-white">✓</span>
          <p className="text-sm text-ink">
            <span className="font-semibold">{lang === "ar" ? "تم الحفظ." : "Saved."}</span>{" "}
            {lang === "ar" ? "التغييرات باينة على بروفايلك العام دلوقتي." : "Your public profile shows the changes now."}
          </p>
        </div>
      )}
      <form action={saveProfile} className="mt-6 card p-6 space-y-5">
        <input type="hidden" name="lang" value={lang} />
        <input type="hidden" name="next" value="/settings/profile" />
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="handle">{t.handle}</label>
            <input id="handle" name="handle" defaultValue={p?.handle ?? user.handle} required pattern="[a-z0-9_]{3,30}" className="field" dir="ltr" />
          </div>
          <div>
            <label className="label" htmlFor="display_name">{t.displayName}</label>
            <input id="display_name" name="display_name" defaultValue={p?.display_name ?? ""} placeholder={lang === "ar" ? `مثال: ${p?.handle ?? user.handle}` : `e.g. ${p?.handle ?? user.handle}`} className="field" />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="headline">{t.headline}</label>
          <input id="headline" name="headline" maxLength={120} defaultValue={p?.headline ?? ""} className="field" />
        </div>
        <div>
          <label className="label" htmlFor="bio">{t.bio}</label>
          <textarea id="bio" name="bio" rows={4} minLength={40} maxLength={600} required defaultValue={p?.bio ?? ""} className="field" />
        </div>
        <fieldset>
          <legend className="label">{t.skills} / {t.interests}</legend>
          <div className="flex flex-wrap gap-2 rounded-lg border border-line p-3">
            {skills.map((s: any) => (
              <label key={s.slug} className="cursor-pointer select-none">
                <input type="checkbox" name="skills" value={s.slug} defaultChecked={mineSet.has(s.slug)} className="peer sr-only" />
                <span className="chip inline-block text-sm peer-checked:border-ink peer-checked:bg-ink peer-checked:text-paper">
                  {lang === "ar" ? s.name_ar : s.name_en}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="label">{t.goals}</legend>
          <div className="flex flex-wrap gap-3">
            {goals.map(([v, label]) => (
              <label key={v} className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="goals" value={v} defaultChecked={myGoals.has(v)} />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="open_to_collab" defaultChecked={!!p?.open_to_collab} />
          {t.openToCollab}
        </label>
        <button className="btn btn-primary">{lang === "ar" ? "احفظ" : "Save"}</button>
      </form>
    </div>
  );
}
