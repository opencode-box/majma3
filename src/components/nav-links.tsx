"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function NavLinks({
  items,
}: {
  items: { href: string; label: string }[];
}) {
  const pathname = usePathname() || "/";
  const norm = (p: string) => p.replace(/^\/en(?=\/|$)/, "") || "/";
  const here = norm(pathname);
  return (
    <nav className="ms-2 hidden items-center gap-1 text-sm md:flex" aria-label="التنقل الرئيسي">
      {items.map((it) => {
        const target = norm(it.href);
        const active = here === target || (target !== "/" && here.startsWith(target));
        return (
          <Link
            key={it.href}
            href={it.href}
            aria-current={active ? "page" : undefined}
            className={
              active
                ? "rounded-full bg-clay px-3.5 py-1.5 font-bold text-[#180a05] shadow-[0_6px_16px_-8px_rgba(255,74,28,0.9)]"
                : "rounded-full px-3.5 py-1.5 text-ink-soft hover:bg-paper-2"
            }
          >
            {it.label}
          </Link>
        );
      })}
    </nav>
  );
}
