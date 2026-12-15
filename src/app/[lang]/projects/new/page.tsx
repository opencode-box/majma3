import { redirect } from "next/navigation";
import { getDict, type Locale } from "../../../../lib/i18n";
import { currentUser } from "../../../../lib/auth";
import { taxonomies } from "../../../../lib/data";
import { q } from "../../../../lib/db";
import { createProject } from "../../../../lib/actions";

export const dynamic = "force-dynamic";

export default async function NewProject({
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
  const [{ categories, types }, tags] = await Promise.all([
    taxonomies(),
    q<any>(`select slug, name_ar, name_en from tags where kind in ('skill','technology') order by name_ar limit 80`),
  ]);
  return (
    <div className="container-page py-10 max-w-3xl">
      <h1 className="text-2xl font-bold">{t.newProject}</h1>
      <p className="text-ink-soft mt-1 text-sm">{lang === "ar" ? "اختار النوع صح: الفكرة لسه مفيش حاجة مبنية، المشروع فيه حاجة بتتفتح، مفتوح المصدر ليه ريبو وترخيص، الستارت أب ليه عملاء أو شركة." : "Pick the right kind: an idea has nothing built, a project has something openable, open source needs a repo and licence, a startup has customers or a company."}</p>
      {sp.error && <p className="mt-4 rounded-lg border border-danger/40 bg-danger/5 px-4 py-2 text-sm text-danger">{String(sp.error)}</p>}
      <form action={createProject} className="mt-6 card p-6 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="name">{t.name}</label>
            <input id="name" name="name" required minLength={2} className="field" />
          </div>
          <div>
            <label className="label" htmlFor="kind">{t.kind}</label>
            <select id="kind" name="kind" className="field">
              <option value="project">{t.project}</option>
              <option value="idea">{t.idea}</option>
              <option value="open_source">{t.open_source}</option>
              <option value="startup">{t.startup}</option>
            </select>
          </div>
        </div>
        <div>
          <label className="label" htmlFor="tagline">{t.taglineField}</label>
          <input id="tagline" name="tagline" required minLength={10} maxLength={120} className="field" />
        </div>
        <div>
          <label className="label" htmlFor="description">{t.description}</label>
          <textarea id="description" name="description" required minLength={50} rows={7} className="field" placeholder={lang === "ar" ? "مشروعك بيعمل إيه، لمين، وإيه اللي محتاجه. الوصف بيدعم Markdown بسيط." : "What it does, for whom, what it needs. Simple markdown works."} />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="label" htmlFor="category">{t.category}</label>
            <select id="category" name="category" className="field">
              {categories.map((c: any) => <option key={c.slug} value={c.slug}>{lang === "ar" ? c.name_ar : c.name_en}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="project_type">{t.type}</label>
            <select id="project_type" name="project_type" className="field">
              {types.map((c: any) => <option key={c.slug} value={c.slug}>{lang === "ar" ? c.name_ar : c.name_en}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="stage">{t.stage}</label>
            <select id="stage" name="stage" className="field">
              {["idea", "prototype", "mvp", "launched", "growing"].map((s) => <option key={s} value={s}>{t[s]}</option>)}
            </select>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="website_url">{t.website}</label>
            <input id="website_url" name="website_url" type="url" className="field" dir="ltr" placeholder="https://" />
          </div>
          <div>
            <label className="label" htmlFor="repo_url">{t.repo}</label>
            <input id="repo_url" name="repo_url" type="url" className="field" dir="ltr" placeholder="https://github.com/…" />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="label" htmlFor="license">{t.license}</label>
            <input id="license" name="license" className="field" dir="ltr" placeholder="MIT" />
          </div>
          <div>
            <label className="label" htmlFor="body_lang">{lang === "ar" ? "لغة المحتوى" : "Content language"}</label>
            <select id="body_lang" name="body_lang" className="field">
              <option value="ar">العربية</option>
              <option value="en">English</option>
              <option value="mixed">مختلط</option>
            </select>
          </div>
          <div>
            <label className="label" htmlFor="has_revenue">{lang === "ar" ? "فيه إيراد؟" : "Has revenue?"}</label>
            <select id="has_revenue" name="has_revenue" className="field">
              <option value="">—</option>
              <option value="no">{lang === "ar" ? "لأ" : "No"}</option>
              <option value="yes">{lang === "ar" ? "أيوه" : "Yes"}</option>
            </select>
          </div>
        </div>
        <fieldset>
          <legend className="label">{lang === "ar" ? "تقنيات ومهارات" : "Technologies and skills"}</legend>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 max-h-56 overflow-auto border border-line rounded-lg p-3">
            {tags.map((tg: any) => (
              <label key={tg.slug} className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="tags" value={tg.slug} />
                {lang === "ar" ? tg.name_ar : tg.name_en}
              </label>
            ))}
          </div>
        </fieldset>
        <button className="btn btn-primary">{lang === "ar" ? "احفظ كمسودة" : "Save as draft"}</button>
      </form>
    </div>
  );
}
