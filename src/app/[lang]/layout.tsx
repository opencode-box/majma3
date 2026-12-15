import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { dir, getDict, isLocale } from "../../lib/i18n";
import { currentUser } from "../../lib/auth";
import { SiteHeader } from "../../components/site-header";
import { SiteFooter } from "../../components/site-footer";
import "../globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  return {
    metadataBase: new URL(base),
    title: { default: "مَجمَع — مجتمع عربي للمشاريع", template: "%s · مَجمَع" },
    description:
      "مَجمَع مجتمع عربي للمشاريع: اعرض اللي بتبنيه، قول محتاج إيه، ولاقي الناس اللي تبنيه معاك.",
    openGraph: {
      type: "website",
      siteName: "مَجمَع",
      locale: "ar_EG",
      title: "مَجمَع — مجتمع عربي للمشاريع",
      description: "اعرض مشروعك، قول محتاج إيه، ولاقي فريقك.",
    },
    robots: { index: true, follow: true },
    icons: { icon: [{ url: "/icon.svg", type: "image/svg+xml" }], apple: "/apple-icon.png" },
    manifest: "/manifest.webmanifest",
    themeColor: "#0c0c0c",
  };
}

export default async function LangLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDict(lang);
  const user = await currentUser();
  return (
    <html lang={lang} dir={dir(lang)}>
      <body className="min-h-screen antialiased">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:start-2 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2">
          {lang === "ar" ? "تخطَّ إلى المحتوى" : "Skip to content"}
        </a>
        <SiteHeader locale={lang} t={t} user={user} />
        <main id="main">{children}</main>
        <SiteFooter locale={lang} t={t} />
      </body>
    </html>
  );
}
