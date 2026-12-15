import Link from "next/link";
import { getDict, lp, type Locale } from "../../../lib/i18n";
import { signUp } from "../../../lib/actions";

export default async function Signup({
  params,
  searchParams,
}: {
  params: Promise<{ lang: Locale }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { lang } = await params;
  const sp = await searchParams;
  const t = getDict(lang);
  return (
    <div className="container-page py-12 max-w-md">
      <h1 className="text-2xl font-bold">{t.signup}</h1>
      <p className="text-ink-soft mt-1 text-sm">{lang === "ar" ? "إيميل وكلمة سر، وبعدها بروفايلك." : "Email and password, then your profile."}</p>
      {sp.error && <p className="mt-4 rounded-lg border border-danger/40 bg-danger/5 px-4 py-2 text-sm text-danger">{String(sp.error)}</p>}
      <form action={signUp} className="mt-6 space-y-4 card p-6">
        <input type="hidden" name="lang" value={lang} />
        <div>
          <label className="label" htmlFor="email">{t.email}</label>
          <input id="email" name="email" type="email" required autoComplete="email" className="field" dir="ltr" />
        </div>
        <div>
          <label className="label" htmlFor="password">{t.password}</label>
          <input id="password" name="password" type="password" required minLength={10} autoComplete="new-password" className="field" dir="ltr" />
          <p className="text-xs text-ink-mute mt-1">{lang === "ar" ? "١٠ حروف على الأقل." : "At least 10 characters."}</p>
        </div>
        <button className="btn btn-primary w-full">{t.signup}</button>
      </form>
      <p className="mt-4 text-sm text-ink-soft">
        {lang === "ar" ? "عندك حساب؟ " : "Already have an account? "}
        <Link href={lp(lang, "/login")} className="font-semibold text-clay-deep hover:underline">{t.login}</Link>
      </p>
    </div>
  );
}
