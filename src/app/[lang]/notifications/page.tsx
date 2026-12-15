import Link from "next/link";
import { redirect } from "next/navigation";
import { getDict, lp, type Locale } from "../../../lib/i18n";
import { currentUser } from "../../../lib/auth";
import { q } from "../../../lib/db";
import { timeAgo } from "../../../lib/text";
import { markNotificationsRead } from "../../../lib/actions";

export const dynamic = "force-dynamic";

const KIND_LABEL: Record<string, [string, string]> = {
  application_received: ["وصل طلب جديد", "New application"],
  application_accepted: ["قبلوك في المشروع", "You were accepted"],
  application_rejected: ["مش المشروع ده دلوقتي", "Not this time"],
  project_update: ["تحديث في مشروع بتتابعه", "Update in a project you follow"],
  member_removed: ["خرجت من مشروع", "You left a project"],
};

export default async function Notifications({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params;
  const t = getDict(lang);
  const user = await currentUser();
  if (!user) redirect(`/login`);
  const rows = await q<any>(
    `select n.*, p.handle as actor_handle from notifications n left join profiles p on p.id = n.actor_id
      where n.profile_id = $1 order by n.created_at desc limit 50`,
    [user.id]
  );
  return (
    <div className="container-page py-10 max-w-2xl">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t.notifications}</h1>
        <form action={markNotificationsRead}>
          <button className="btn btn-ghost text-sm">{lang === "ar" ? "علّم الكل كمقروء" : "Mark all read"}</button>
        </form>
      </div>
      <div className="mt-6 space-y-2">
        {rows.length === 0 && <p className="text-sm text-ink-mute">{lang === "ar" ? "مفيش إشعارات." : "No notifications."}</p>}
        {rows.map((n: any) => (
          <div key={n.id} className={`card p-4 ${n.read_at ? "" : "border-clay/40"}`}>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-sm">{KIND_LABEL[n.kind]?.[lang === "ar" ? 0 : 1] ?? n.kind}</span>
              <span className="text-xs text-ink-mute ms-auto">{timeAgo(n.created_at, lang)}</span>
            </div>
            <p className="text-sm text-ink-soft mt-1">
              {n.data?.project ? `${n.data.project}` : n.data?.message ?? ""}
              {n.actor_handle ? ` · @${n.actor_handle}` : ""}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
