import Link from "next/link";
import { lp, type Locale } from "../lib/i18n";

export function SiteFooter({ locale, t }: { locale: Locale; t: any }) {
  return (
    <footer className="mt-16 border-t border-line bg-paper-2">
      <div className="container-page py-8 flex flex-wrap items-center gap-4 text-sm text-ink-soft">
        <span className="font-semibold text-ink">{t.site}</span>
        <span>{t.footerNote}</span>
        <nav className="ms-auto flex gap-4">
          <Link href={lp(locale, "/explore")} className="hover:text-ink">{t.explore}</Link>
          <Link href={lp(locale, "/people")} className="hover:text-ink">{t.people}</Link>
          <Link href={lp(locale, "/collaboration")} className="hover:text-ink">{t.collaboration}</Link>
        </nav>
      </div>
    </footer>
  );
}
