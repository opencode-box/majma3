"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("page error", error.digest ?? error.message);
  }, [error]);
  return (
    <div className="container-page py-20 max-w-lg text-center">
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-clay-deep">خطأ</p>
      <h1 className="display mt-3 text-3xl">حصلت مشكلة في تحميل الصفحة</h1>
      <p className="mt-3 text-ink-soft">جرّب تحديث الصفحة. لو المشكلة كملت، ارجع للاستكشاف.</p>
      <div className="mt-6 flex justify-center gap-3">
        <button onClick={reset} className="btn btn-primary">حاول تاني</button>
        <Link href="/explore" className="btn btn-ghost">استكشف المشاريع</Link>
      </div>
    </div>
  );
}
