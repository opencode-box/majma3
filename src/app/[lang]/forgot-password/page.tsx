import Link from "next/link";
import { getDict, lp, type Locale } from "../../../lib/i18n";
import { requestPasswordReset } from "../../../lib/actions";

export const dynamic = "force-dynamic";

export default async function ForgotPassword({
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
  const sent = sp.sent === "1";
  return (
    <div className="container-page py-12 max-w-md">
      <h1 className="text-2xl font-bold">{lang === "ar" ? "نسيت كلمة السر" : "Forgot your password"}</h1>
      {error && <p className="mt-4 rounded-lg border border-danger/40 bg-danger/5 px-4 py-2 text-sm text-danger">{error}</p>}
      {sent ? (
        <div className="mt-6 card p-6 space-y-4">
          <p className="text-sm text-ink-soft">
            {lang === "ar"
              ? "لو الإيميل ده متسجل عندنا، اللينك جاهز. صالح ساعة واحدة، وبيتستخدم مرة واحدة بس."
              : "If that email is registered, the link is ready. It is valid for one hour and works once."}
          </p>
          {token && (
            <>
              <p className="text-sm text-ink-soft">
                {lang === "ar"
                  ? "مفيش مزود إيميل متوصل بالموقع لسه، فاللينك هنا لحد ما نركّب واحد."
                  : "No email provider is wired to this deployment yet, so here is the link for now."}
              </p>
              <Link href={lp(lang, `/reset-password?token=${token}`)} className="btn btn-primary w-full">
                {lang === "ar" ? "افتح اللينك وغيّر كلمة السر" : "Open the link and set a new password"}
              </Link>
            </>
          )}
          <Link href={lp(lang, "/login")} className="btn btn-ghost w-full">{t.login}</Link>
        </div>
      ) : (
        <form action={requestPasswordReset} className="mt-6 space-y-4 card p-6">
          <input type="hidden" name="lang" value={lang} />
          <div>
            <label className="label" htmlFor="email">{t.email}</label>
            <input id="email" name="email" type="email" required autoComplete="email" className="field" dir="ltr" />
          </div>
          <button className="btn btn-primary w-full">{lang === "ar" ? "ابعتلي لينك" : "Send me a link"}</button>
        </form>
      )}
      <p className="mt-4 text-sm text-ink-soft">
        <Link href={lp(lang, "/login")} className="font-semibold text-clay-deep hover:underline">{t.login}</Link>
      </p>
    </div>
  );
}
