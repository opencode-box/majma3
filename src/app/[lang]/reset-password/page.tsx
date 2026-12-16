import Link from "next/link";
import { getDict, lp, type Locale } from "../../../lib/i18n";
import { resetPassword } from "../../../lib/actions";

export const dynamic = "force-dynamic";

export default async function ResetPassword({
  params,
  searchParams,
}: {
  params: Promise<{ lang: Locale }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { lang } = await params;
  const sp = await searchParams;
  const t = getDict(lang);
  const token = typeof sp.token === "string" ? sp.token : "";
  const error = typeof sp.error === "string" ? sp.error : "";
  if (!token) {
    return (
      <div className="container-page py-12 max-w-md">
        <h1 className="text-2xl font-bold">{lang === "ar" ? "اللينك ناقص" : "Missing link"}</h1>
        <p className="mt-4 text-sm text-ink-soft">
          {lang === "ar" ? "اطلب لينك جديد من صفحة نسيت كلمة السر." : "Request a new link from the forgot-password page."}
        </p>
        <Link href={lp(lang, "/forgot-password")} className="btn btn-primary mt-6 w-full">
          {lang === "ar" ? "لينك جديد" : "New link"}
        </Link>
      </div>
    );
  }
  return (
    <div className="container-page py-12 max-w-md">
      <h1 className="text-2xl font-bold">{lang === "ar" ? "كلمة سر جديدة" : "Set a new password"}</h1>
      {error && <p className="mt-4 rounded-lg border border-danger/40 bg-danger/5 px-4 py-2 text-sm text-danger">{error}</p>}
      <form action={resetPassword} className="mt-6 space-y-4 card p-6">
        <input type="hidden" name="lang" value={lang} />
        <input type="hidden" name="token" value={token} />
        <div>
          <label className="label" htmlFor="password">{t.password}</label>
          <input id="password" name="password" type="password" required minLength={10} autoComplete="new-password" className="field" dir="ltr" />
          <p className="text-xs text-ink-mute mt-1">{lang === "ar" ? "١٠ حروف على الأقل" : "10 characters minimum"}</p>
        </div>
        <div>
          <label className="label" htmlFor="confirm">{lang === "ar" ? "تأكيد كلمة السر" : "Confirm password"}</label>
          <input id="confirm" name="confirm" type="password" required minLength={10} autoComplete="new-password" className="field" dir="ltr" />
        </div>
        <button className="btn btn-primary w-full">{lang === "ar" ? "احفظ" : "Save"}</button>
      </form>
      <p className="mt-4 text-sm text-ink-soft">
        <Link href={lp(lang, "/login")} className="font-semibold text-clay-deep hover:underline">{t.login}</Link>
      </p>
    </div>
  );
}
