import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-page py-20 text-center">
      <h1 className="text-3xl font-bold">الصفحة مش موجودة</h1>
      <p className="text-ink-soft mt-2">يمكن المشروع اتحذف أو اللينك قديم.</p>
      <Link href="/explore" className="btn btn-primary mt-6 inline-flex">استكشف المشاريع</Link>
    </div>
  );
}
