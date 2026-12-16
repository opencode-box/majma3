import Link from "next/link";
import { lp, type Locale } from "../lib/i18n";

export function SettingsTabs({ locale, active }: { locale: Locale; active: "profile" | "account" }) {
  const tabs = [
    { key: "profile", href: lp(locale, "/settings/profile"), label: locale === "ar" ? "البروفايل" : "Profile" },
    { key: "account", href: lp(locale, "/settings/account"), label: locale === "ar" ? "الحساب" : "Account" },
  ] as const;
  return (
    <nav className="flex items-center gap-1 border-b border-line" aria-label={locale === "ar" ? "إعدادات" : "Settings"}>
      {tabs.map((tab) => (
        <Link
          key={tab.key}
          href={tab.href}
          aria-current={active === tab.key ? "page" : undefined}
          className={
            active === tab.key
              ? "border-b-2 border-ink px-3 py-2 text-sm font-semibold text-ink"
              : "border-b-2 border-transparent px-3 py-2 text-sm text-ink-soft hover:text-ink"
          }
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}
