import Link from "next/link";

export default function NotFound() {
  return (
    <html lang="ar" dir="rtl">
      <body style={{ fontFamily: "system-ui, sans-serif", background: "#f2efe8", color: "#0c0c0c", margin: 0 }}>
        <main style={{ maxWidth: 520, margin: "0 auto", padding: "96px 24px", textAlign: "center" }}>
          <p style={{ fontFamily: "monospace", fontSize: 11, letterSpacing: "0.2em", color: "#c1360f" }}>404</p>
          <h1 style={{ fontSize: 30, margin: "12px 0 8px" }}>الصفحة مش موجودة</h1>
          <p style={{ color: "#332f29", lineHeight: 1.8 }}>يمكن المشروع اتحذف، أو اللينك قديم. جرّب الاستكشاف.</p>
          <p style={{ marginTop: 24 }}>
            <Link href="/explore" style={{ background: "#ff4a1c", color: "#180a05", padding: "10px 20px", textDecoration: "none", fontWeight: 700, borderRadius: 2 }}>
              استكشف المشاريع
            </Link>
          </p>
        </main>
      </body>
    </html>
  );
}
