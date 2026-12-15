import Link from "next/link";
import { lp, type Locale } from "../lib/i18n";
import { q } from "../lib/db";
import type { SessionUser } from "../lib/auth";

export async function SiteHeader({
  locale,
  t,
  user,
}: {
  locale: Locale;
  t: any;
  user: SessionUser | null;
}) {
  let unread = 0;
  if (user) {
    const rows = await q<{ n: number }>(
      "select count(*)::int as n from notifications where profile_id = $1 and read_at is null",
      [user.id]
    );
    unread = rows[0]?.n ?? 0;
  }
  return (
    <header className="border-b border-line bg-paper/90 backdrop-blur sticky top-0 z-30">
      <div className="container-page flex items-center gap-3 py-3">
        <Link href={lp(locale, "/")} className="flex items-baseline gap-2">
          <span className="text-2xl font-bold tracking-tight">{t.site}</span>
          <span className="hidden sm:inline text-xs text-ink-mute">{t.tagline}</span>
        </Link>
        <nav className="ms-auto flex items-center gap-1 text-sm">
          <Link className="px-2.5 py-1.5 rounded-lg hover:bg-paper-2" href={lp(locale, "/explore")}>
            {t.explore}
          </Link>
          <Link className="px-2.5 py-1.5 rounded-lg hover:bg-paper-2" href={lp(locale, "/people")}>
            {t.people}
          </Link>
          <Link className="px-2.5 py-1.5 rounded-lg hover:bg-paper-2 hidden sm:inline-block" href={lp(locale, "/collaboration")}>
            {t.collaboration}
          </Link>
          <Link
            className="px-2 text-ink-mute hover:text-ink"
            href={locale === "ar" ? "/en" : "/"}
            aria-label={locale === "ar" ? "English" : "العربية"}
          >
            {locale === "ar" ? "EN" : "ع"}
          </Link>
        </nav>
        <div className="flex items-center gap-2">
          {user ? (
            <>
              <Link href={lp(locale, "/notifications")} className="relative px-2 py-1.5 text-sm rounded-lg hover:bg-paper-2">
                {t.notifications}
                {unread > 0 && (
                  <span className="absolute -top-1 -end-1 min-w-5 h-5 rounded-full bg-clay text-white text-[11px] grid place-items-center px-1">
                    {unread}
                  </span>
                )}
              </Link>
              <Link href={lp(locale, "/dashboard")} className="btn btn-ghost text-sm">
                {t.dashboard}
              </Link>
              <Link href={lp(locale, `/u/${user.handle}`)} className="btn btn-primary text-sm">
                @{user.handle}
              </Link>
            </>
          ) : (
            <>
              <Link href={lp(locale, "/login")} className="btn btn-ghost text-sm">
                {t.login}
              </Link>
              <Link href={lp(locale, "/signup")} className="btn btn-primary text-sm">
                {t.signup}
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
