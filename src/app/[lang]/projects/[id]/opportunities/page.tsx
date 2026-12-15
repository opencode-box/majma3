import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getDict, lp, type Locale } from "../../../../../lib/i18n";
import { currentUser } from "../../../../../lib/auth";
import { projectById, projectOpportunities } from "../../../../../lib/data";
import { closeOpportunity, createOpportunity } from "../../../../../lib/actions";

export const dynamic = "force-dynamic";

export default async function Opportunities({
  params,
  searchParams,
}: {
  params: Promise<{ lang: Locale; id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { lang, id } = await params;
  const sp = await searchParams;
  const t = getDict(lang);
  const user = await currentUser();
  if (!user) redirect(`/login`);
  const p = await projectById(id);
  if (!p) notFound();
  if (p.owner_id !== user.id) notFound();
  const opps = await projectOpportunities(id);
  return (
    <div className="container-page py-10 max-w-3xl">
      <h1 className="text-2xl font-bold">{t.opportunities}: {p.name}</h1>
      {sp.error && <p className="mt-4 rounded-lg border border-danger/40 bg-danger/5 px-4 py-2 text-sm text-danger">{String(sp.error)}</p>}
      <div className="mt-6 space-y-3">
        {opps.length === 0 && <p className="text-sm text-ink-mute">{t.noOpportunities}</p>}
        {opps.map((o: any) => (
          <div key={o.id} className="card p-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold">{o.role_title}</span>
              <span className="chip">{t[o.kind] ?? o.kind}</span>
              <span className={`chip ${o.compensation === "unpaid" ? "border-gold/50 bg-gold/10" : "border-olive/40 bg-olive-soft text-olive"}`}>
                {t[o.compensation] ?? o.compensation}{o.compensation_details ? ` · ${o.compensation_details}` : ""}
              </span>
              <span className="chip">{o.status === "open" ? (lang === "ar" ? "مفتوحة" : "Open") : (lang === "ar" ? "مكتمل" : "Filled")}</span>
              <span className="text-xs text-ink-mute">{o.positions_filled}/{o.positions_total} · {o.application_count} {lang === "ar" ? "طلب" : "applications"}</span>
              {o.status === "open" && (
                <form action={closeOpportunity} className="ms-auto">
                  <input type="hidden" name="id" value={o.id} />
                  <button className="btn btn-ghost text-xs">{lang === "ar" ? "اقفلها" : "Close"}</button>
                </form>
              )}
            </div>
            <p className="mt-2 text-sm text-ink-soft">{o.description}</p>
          </div>
        ))}
      </div>

      <h2 className="text-lg font-semibold mt-10 mb-3">{lang === "ar" ? "أضف فرصة" : "Add a role"}</h2>
      <form action={createOpportunity} className="card p-6 space-y-4">
        <input type="hidden" name="project_id" value={p.id} />
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="role_title">{t.roleTitle}</label>
            <input id="role_title" name="role_title" required className="field" />
          </div>
          <div>
            <label className="label" htmlFor="kind">{t.roleKind}</label>
            <select id="kind" name="kind" className="field">
              {["co_founder", "core_team", "contributor", "volunteer", "freelancer", "business_partner", "mentor"].map((k) => (
                <option key={k} value={k}>{t[k]}</option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className="label" htmlFor="description">{t.roleDescription}</label>
          <textarea id="description" name="description" required rows={4} className="field" />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="label" htmlFor="commitment">{t.commitment}</label>
            <select id="commitment" name="commitment" className="field">
              {["few_hours_week", "part_time", "full_time", "flexible"].map((c) => <option key={c} value={c}>{t[c]}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="compensation">{t.compensation}</label>
            <select id="compensation" name="compensation" className="field">
              {["unpaid", "equity", "paid", "open_to_discussion"].map((c) => <option key={c} value={c}>{t[c]}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="positions_total">{t.positions}</label>
            <input id="positions_total" name="positions_total" type="number" min={1} max={20} defaultValue={1} className="field" />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="compensation_details">{lang === "ar" ? "تفاصيل المقابل (مطلوبة لو مدفوع أو حصة)" : "Compensation details (required for paid or equity)"}</label>
          <input id="compensation_details" name="compensation_details" className="field" placeholder={lang === "ar" ? "مثال: ٣٠٠٠–٥٠٠٠ جنيه شهريًا، أو ٢–٥٪" : "e.g. 3,000–5,000 EGP/month, or 2–5%"} />
        </div>
        <button className="btn btn-primary">{t.save}</button>
      </form>
      <p className="mt-6 text-sm">
        <Link href={lp(lang, `/projects/${p.id}/applications`)} className="text-clay-deep font-semibold hover:underline">{t.reviewApplications} →</Link>
      </p>
    </div>
  );
}
