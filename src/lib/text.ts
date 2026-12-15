export function slugify(input: string): string {
  const ascii = input
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 48);
  return ascii;
}

export function shortId(len = 6): string {
  return Math.random().toString(36).slice(2, 2 + len);
}

export function makeSlug(name: string): string {
  const s = slugify(name);
  return s.length >= 3 ? s : `p-${shortId()}`;
}

export function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] as string));
}

export function renderMarkdownLite(src: string): string {
  const safe = escapeHtml(src);
  const withBlocks = safe
    .split(/\n{2,}/)
    .map((block) => {
      if (/^#{1,3}\s/.test(block)) {
        const level = (block.match(/^#+/) as RegExpMatchArray)[0].length;
        return `<h${level + 1}>${block.replace(/^#{1,3}\s+/, "")}</h${level + 1}>`;
      }
      if (/^[-*]\s/m.test(block)) {
        const items = block
          .split("\n")
          .filter((l) => /^[-*]\s/.test(l))
          .map((l) => `<li>${l.replace(/^[-*]\s+/, "")}</li>`)
          .join("");
        return `<ul>${items}</ul>`;
      }
      return `<p>${block.replace(/\n/g, "<br/>")}</p>`;
    })
    .join("");
  return withBlocks.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
}

export function formatDate(value: string | Date | null, locale: "ar" | "en"): string {
  if (!value) return "";
  const d = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat(locale === "ar" ? "ar-EG" : "en-GB", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(d);
}

export function timeAgo(value: string | Date, locale: "ar" | "en"): string {
  const d = typeof value === "string" ? new Date(value) : value;
  const diff = Math.floor((Date.now() - d.getTime()) / 1000);
  const units: [number, string, string][] = [
    [60, "ثانية", "second"],
    [3600, "دقيقة", "minute"],
    [86400, "ساعة", "hour"],
    [2592000, "يوم", "day"],
    [31536000, "شهر", "month"],
  ];
  if (diff < 60) return locale === "ar" ? "الآن" : "just now";
  for (let i = 1; i < units.length; i++) {
    if (diff < units[i][0]) {
      const n = Math.floor(diff / units[i - 1][0]);
      if (locale === "ar") {
        const label = units[i][1];
        return `قبل ${n} ${label}`;
      }
      const label = units[i][2];
      return `${n} ${label}${n > 1 ? "s" : ""} ago`;
    }
  }
  const n = Math.floor(diff / 31536000);
  return locale === "ar" ? `قبل ${n} سنة` : `${n} year${n > 1 ? "s" : ""} ago`;
}
