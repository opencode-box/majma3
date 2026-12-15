import Link from "next/link";
import { getDict, lp, type Locale } from "../../../lib/i18n";
import { verifyEmail } from "../../../lib/actions";

export default async function Verify({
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
  return (
    <div className="container-page py-12 max-w-lg">
      <h1 className="text-2xl font-bold">{t.verifyTitle}</h1>
      {error ? (
        <p className="mt-4 rounded-lg border border-danger/40 bg-danger/5 px-4 py-2 text-sm text-danger">{error}</p>
      ) : (
        <p className="mt-2 text-ink-soft">{t.verifySent}</p>
      )}
      <div className="mt-6 card p-6 space-y-4">
        <p className="text-sm text-ink-soft">
          {lang === "ar"
            ? "مفيش مزود إيميل متوصل بالموقع لسه، فبنعرض اللينك هنا مؤقتًا لحد ما نركّب واحد. اللينك صالح ٢٤ ساعة."
            : "No email provider is wired to this deployment yet, so the link is shown here for now. It is valid for 24 hours."}
        </p>
        {token && (
          <form action={verifyEmail}>
            <input type="hidden" name="token" value={token} />
            <button className="btn btn-primary w-full">{lang === "ar" ? "أكّد الإيميل" : "Confirm email"}</button>
          </form>
        )}
        {!token && (
          <Link href={lp(lang, "/login")} className="btn btn-ghost w-full">{t.login}</Link>
        )}
      </div>
    </div>
  );
}
