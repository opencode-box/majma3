import Link from "next/link";
import { getDict, lp, type Locale } from "../../../../lib/i18n";
import { currentUser } from "../../../../lib/auth";
import { redirect } from "next/navigation";
import { one } from "../../../../lib/db";
import { changeEmail, changePassword, deleteAccount } from "../../../../lib/actions";

export const dynamic = "force-dynamic";

export default async function SettingsAccount({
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
  const u = await one<any>(`select email, email_verified_at from app_users where id = $1`, [user.id]);
  const error = typeof sp.error === "string" ? sp.error : "";
  const saved = sp.saved === "1";
  const token = typeof sp.token === "string" ? sp.token : "";
  return (
    <div className="container-page py-10 max-w-2xl space-y-8">
      <div className="flex items-baseline justify-between gap-4">
        <h1 className="text-2xl font-bold">{lang === "ar" ? "إعدادات الحساب" : "Account settings"}</h1>
        <Link href={lp(lang, "/settings/profile")} className="text-sm font-semibold text-clay-deep hover:underline">
          {lang === "ar" ? "البروفايل" : "Profile"}
        </Link>
      </div>
      {error && <p className="rounded-lg border border-danger/40 bg-danger/5 px-4 py-2 text-sm text-danger">{error}</p>}
      {saved && <p className="rounded-lg border border-olive/40 bg-olive/5 px-4 py-2 text-sm text-olive">{lang === "ar" ? "اتحفظ" : "Saved"}</p>}

      <section className="card p-6 space-y-4">
        <h2 className="text-lg font-semibold">{lang === "ar" ? "الإيميل" : "Email"}</h2>
        <p className="text-sm text-ink-soft" dir="ltr">{u?.email}</p>
        {!u?.email_verified_at && (
          <p className="text-sm text-danger">{lang === "ar" ? "الإيميل ده مش متأكد منه." : "This email is not verified."}</p>
        )}
        {sp.email_sent === "1" && token && (
          <div className="rounded-lg border border-line bg-surface p-4 space-y-2">
            <p className="text-sm text-ink-soft">
              {lang === "ar" ? "الإيميل اتغيّر. أكّده من اللينك ده:" : "Email changed. Verify it with this link:"}
            </p>
            <Link href={lp(lang, `/verify?token=${token}`)} className="btn btn-ghost w-full">
              {lang === "ar" ? "أكّد الإيميل الجديد" : "Verify the new email"}
            </Link>
          </div>
        )}
        <form action={changeEmail} className="space-y-3">
          <input type="hidden" name="lang" value={lang} />
          <div>
            <label className="label" htmlFor="email">{lang === "ar" ? "إيميل جديد" : "New email"}</label>
            <input id="email" name="email" type="email" required className="field" dir="ltr" />
          </div>
          <button className="btn btn-ghost">{lang === "ar" ? "غيّر الإيميل" : "Change email"}</button>
        </form>
      </section>

      <section className="card p-6 space-y-4">
        <h2 className="text-lg font-semibold">{lang === "ar" ? "كلمة السر" : "Password"}</h2>
        <form action={changePassword} className="space-y-3">
          <input type="hidden" name="lang" value={lang} />
          <div>
            <label className="label" htmlFor="current">{lang === "ar" ? "كلمة السر الحالية" : "Current password"}</label>
            <input id="current" name="current" type="password" required autoComplete="current-password" className="field" dir="ltr" />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="password">{lang === "ar" ? "كلمة سر جديدة" : "New password"}</label>
              <input id="password" name="password" type="password" required minLength={10} autoComplete="new-password" className="field" dir="ltr" />
            </div>
            <div>
              <label className="label" htmlFor="confirm">{lang === "ar" ? "تأكيد" : "Confirm"}</label>
              <input id="confirm" name="confirm" type="password" required minLength={10} autoComplete="new-password" className="field" dir="ltr" />
            </div>
          </div>
          <button className="btn btn-ghost">{lang === "ar" ? "غيّر كلمة السر" : "Change password"}</button>
        </form>
      </section>

      <section className="card p-6 space-y-3 border-danger/30">
        <h2 className="text-lg font-semibold">{lang === "ar" ? "حذف الحساب" : "Delete account"}</h2>
        <p className="text-sm text-ink-soft">
          {lang === "ar"
            ? "مشاريعك هتتشال من العلن، وطلباتك هتتشال من أسماء أصحابها. الخطوة دي مش بترجع."
            : "Your projects come off the public site and your applications lose your name. This cannot be undone."}
        </p>
        <form action={deleteAccount}>
          <input type="hidden" name="lang" value={lang} />
          <button className="btn btn-ghost text-danger">{lang === "ar" ? "احذف الحساب" : "Delete my account"}</button>
        </form>
      </section>
    </div>
  );
}
