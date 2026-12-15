import Link from "next/link";
import { notFound } from "next/navigation";
import { getDict, lp, type Locale } from "../../../../lib/i18n";
import { currentUser } from "../../../../lib/auth";
import { one } from "../../../../lib/db";
import { myApplicationFor } from "../../../../lib/data";
import { applyToOpportunity } from "../../../../lib/actions";

export const dynamic = "force-dynamic";

export default async function OpportunityPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: Locale; id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { lang, id } = await params;
  const sp = await searchParams;
  const t = getDict(lang);
  const opp = await one<any>(
    `select o.*, p.slug, p.name as project_name, p.kind as project_kind, pr.handle as owner_handle
       from opportunities o join projects p on p.id = o.project_id join profiles pr on pr.id = p.owner_id
      where o.id = $1`,
    [id]
  );
  if (!opp) notFound();
  const user = await currentUser();
  const existing = user ? await myApplicationFor(id, user.id) : null;
  const error = typeof sp.error === "string" ? sp.error : "";
  const segment = opp.project_kind === "open_source" ? "open-source" : opp.project_kind === "startup" ? "startups" : opp.project_kind === "idea" ? "ideas" : "projects";

  return (
    <div className="container-page py-10 max-w-3xl">
      <nav className="text-xs text-ink-mute mb-4">
        <Link href={lp(lang, `/${segment}/${opp.slug}`)} className="hover:text-ink">{opp.project_name}</Link>
        <span className="mx-2" aria-hidden>›</span>
        <span>{opp.role_title}</span>
      </nav>
      <h1 className="text-3xl font-bold">{opp.role_title}</h1>
      <div className="mt-3 flex flex-wrap gap-2">
        <span className="chip">{t[opp.kind] ?? opp.kind}</span>
        <span className={`chip ${opp.compensation === "unpaid" ? "border-gold/50 bg-gold/10" : "border-olive/40 bg-olive-soft text-olive"}`}>
          {t[opp.compensation] ?? opp.compensation}{opp.compensation_details ? ` · ${opp.compensation_details}` : ""}
        </span>
        <span className="chip">{t[opp.commitment] ?? opp.commitment}</span>
        <span className="chip">{lang === "ar" ? `${opp.positions_total - opp.positions_filled} من ${opp.positions_total} متاح` : `${opp.positions_total - opp.positions_filled} of ${opp.positions_total} open`}</span>
      </div>
      <p className="mt-6 text-[1.02rem] leading-[1.95] whitespace-pre-line">{opp.description}</p>

      {sp.applied && (
        <p className="mt-6 rounded-lg border border-olive/40 bg-olive-soft px-4 py-3 text-sm text-olive">
          {lang === "ar" ? "طلبك وصل لصاحب المشروع. هتلاقيه في لوحتك." : "Your application reached the owner. It is in your dashboard."}
        </p>
      )}
      {error && (
        <p className="mt-6 rounded-lg border border-danger/40 bg-danger/5 px-4 py-3 text-sm text-danger">{error}</p>
      )}

      <section className="mt-8 card p-6">
        {!user ? (
          <Link href={lp(lang, "/login")} className="btn btn-primary">{t.signInToApply}</Link>
        ) : existing ? (
          <div>
            <p className="font-semibold text-olive">{t.applied}</p>
            <p className="text-sm text-ink-soft mt-1">{lang === "ar" ? "هيوصلك إشعار أول ما يقرروا." : "You will get a notification when they decide."}</p>
          </div>
        ) : opp.status !== "open" ? (
          <p className="text-ink-mute">{lang === "ar" ? "الفرصة دي مقفولة." : "This role is closed."}</p>
        ) : (
          <form action={applyToOpportunity} className="space-y-3">
            <input type="hidden" name="opportunity_id" value={id} />
            <label className="label" htmlFor="message">{t.message}</label>
            <textarea id="message" name="message" rows={6} required minLength={50} maxLength={1500} className="field" placeholder={lang === "ar" ? "اكتب ٥٠ حرف على الأقل: انت مين، عملت إيه قبل كده، وهتساعد إزاي." : "At least 50 characters: who you are, what you have built, how you would help."} />
            <p className="text-xs text-ink-mute">{lang === "ar" ? "بين ٥٠ و ١٥٠٠ حرف." : "Between 50 and 1500 characters."}</p>
            <button className="btn btn-primary">{t.apply}</button>
          </form>
        )}
      </section>
    </div>
  );
}
