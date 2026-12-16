import Link from "next/link";
import { lp, type Locale } from "@/lib/i18n";
import { q } from "@/lib/db";
import { signOut } from "@/lib/actions";
import type { SessionUser } from "@/lib/auth";
import { NavLinks } from "./nav-links";

function initials(name: string | null, handle: string) {
  const src = (name ?? handle).trim();
  return src.slice(0, 2);
}

const HUES = ["#3b5f3a", "#8f3f1e", "#5b4a8a", "#7a5510"];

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
  const hue = user ? HUES[user.handle.charCodeAt(0) % HUES.length] : HUES[0];
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-paper/92 backdrop-blur">
      <div className="container-page flex items-center gap-1.5 py-3 sm:gap-2">
        <Link href={lp(locale, "/")} className="flex items-center gap-2 shrink-0">
          <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden="true" className="shrink-0">
            <rect width="32" height="32" rx="6" fill="#0c0c0c" />
            <path d="M9 21V13l7 5 7-5v8" fill="none" stroke="#f2efe8" strokeWidth="2.6" strokeLinecap="square" />
            <rect x="9" y="24" width="14" height="3" fill="#ff4a1c" />
          </svg>
          <span className="display text-[1.35rem]">{t.site}</span>
        </Link>
        <NavLinks
          items={[
            { href: lp(locale, "/explore"), label: t.explore },
            { href: lp(locale, "/people"), label: t.people },
            { href: lp(locale, "/collaboration"), label: t.collaboration },
          ]}
        />
        <Link
          className="ms-auto px-1 text-[13px] text-ink-mute hover:text-ink sm:px-2 sm:text-sm"
          href={locale === "ar" ? "/en" : "/"}
          hrefLang={locale === "ar" ? "en" : "ar"}
          aria-label={locale === "ar" ? "English" : "العربية"}
        >
          {locale === "ar" ? "EN" : "ع"}
        </Link>
        {user ? (
          <div className="flex items-center gap-2">
            <Link
              href={lp(locale, "/notifications")}
              className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm hover:bg-paper-2"
              aria-label={`${t.notifications}${unread ? ` · ${unread}` : ""}`}
            >
              <span aria-hidden className="sm:hidden">◔</span>
              <span className="hidden sm:inline">{t.notifications}</span>
              {unread > 0 && (
                <span className="grid h-5 min-w-5 shrink-0 place-items-center rounded-full bg-clay px-1 text-[11px] font-bold tabular-nums text-white">
                  {unread}
                </span>
              )}
            </Link>
            <details className="relative">
              <summary className="flex cursor-pointer list-none items-center gap-2 rounded-full border border-line bg-[#fffdf9] py-1 pe-3 ps-1 hover:border-ink/30">
                <span
                  className="grid h-7 w-7 place-items-center rounded-full text-[11px] font-bold text-white"
                  style={{ background: hue }}
                  aria-hidden
                >
                  {initials(user.display_name, user.handle)}
                </span>
                <span className="hidden max-w-[9rem] truncate text-sm font-semibold sm:inline" dir="ltr">@{user.handle}</span>
                <span className="text-[10px] text-ink-mute" aria-hidden>▾</span>
              </summary>
              <div className="absolute end-0 mt-2 w-52 rounded-xl border border-line bg-[#fffdf9] p-1.5 shadow-lg">
                <div className="px-2.5 py-2">
                  <p className="text-sm font-semibold">{user.display_name ?? `@${user.handle}`}</p>
                  <p className="text-xs text-ink-mute" dir="ltr">@{user.handle}</p>
                </div>
                <Link href={lp(locale, "/dashboard")} className="block rounded-lg px-2.5 py-2 text-sm hover:bg-paper-2">
                  {t.dashboard}
                </Link>
                <Link href={lp(locale, `/u/${user.handle}`)} className="block rounded-lg px-2.5 py-2 text-sm hover:bg-paper-2">
                  {locale === "ar" ? "بروفايلي" : "My profile"}
                </Link>
                {(user.role === "admin" || user.role === "moderator") && (
                  <Link href={lp(locale, "/admin")} className="block rounded-lg px-2.5 py-2 text-sm hover:bg-paper-2">
                    {t.admin}
                  </Link>
                )}
                <Link href={lp(locale, "/notifications")} className="block rounded-lg px-2.5 py-2 text-sm hover:bg-paper-2">
                  {t.notifications}
                  {unread > 0 && <span className="ms-1 text-xs text-clay-deep">({unread})</span>}
                </Link>
                <form action={signOut} className="border-t border-line pt-1">
                  <button className="w-full rounded-lg px-2.5 py-2 text-start text-sm text-danger hover:bg-danger/5">
                    {t.logout}
                  </button>
                </form>
              </div>
            </details>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Link href={lp(locale, "/login")} className="btn btn-ghost whitespace-nowrap text-[12.5px] sm:text-sm">
              {t.login}
            </Link>
            <Link href={lp(locale, "/signup")} className="btn btn-primary whitespace-nowrap text-[12.5px] sm:text-sm">
              {t.signup}
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
