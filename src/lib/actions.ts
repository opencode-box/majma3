"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { one, q } from "./db";
import {
  createSession,
  currentUser,
  destroySession,
  hashPassword,
  randomToken,
  requireUser,
  verifyPassword,
} from "./auth";
import { makeSlug } from "./text";
import { rateLimit } from "./rate";
import { requireMember, requireOwner } from "./authz";
import { parse, formObject, signUpSchema, signInSchema, profileSchema, projectSchema, opportunitySchema, applicationSchema, listingSchema, reportSchema, updateSchema } from "./schemas";
import { headers } from "next/headers";

// Notifications are a side effect, never a precondition. A failure here must not
// abort the action that triggered it or undo a write that already landed.
async function notifyQ(sql: string, params: unknown[]) {
  try {
    await q(sql, params);
  } catch (e) {
    console.error("notify failed:", (e as Error).message);
  }
}

async function clientIp(): Promise<string> {
  const h = await headers();
  return (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || "unknown";
}

const RESERVED = new Set(["admin","api","settings","u","projects","ideas","open-source","startups","people","explore","collaboration","login","signup","verify","onboarding","dashboard","notifications","en","ar","healthz","about","terms","privacy","categories","skills","majma3","support"]);

function fd(form: FormData, key: string): string {
  return String(form.get(key) ?? "").trim();
}

export async function signUp(form: FormData) {
  const lang = fd(form, "lang") || "ar";
  const parsed = parse(signUpSchema, formObject(form));
  if (!parsed.ok) redirect(`/signup?error=${encodeURIComponent(parsed.message)}`);
  const { email, password } = parsed.data;
  const ip = await clientIp();
  if (!(await rateLimit("signup:ip", ip, 10, 3600))) redirect(`/signup?error=${encodeURIComponent("محاولات كتير من نفس الجهاز، جرّب بعد شوية")}`);
  if (!(await rateLimit("signup", email, 5, 3600))) redirect(`/signup?error=${encodeURIComponent(lang === "ar" ? "محاولات كتير، جرّب بعد شوية" : "Too many attempts")}`);

  const existing = await one(`select id from app_users where email = $1`, [email]);
  if (existing) redirect(`/signup?error=${encodeURIComponent(lang === "ar" ? "الإيميل ده مستخدم بالفعل" : "That email is already registered")}`);

  const hash = await hashPassword(password);
  const token = randomToken(24);
  const user = await one<{ id: string }>(
    `insert into app_users (email, password_hash, verify_token, verify_token_expires_at)
     values ($1,$2,$3, now() + interval '24 hours') returning id`,
    [email, hash, token]
  );
  const base = email.split("@")[0].replace(/[^a-z0-9_]/g, "").slice(0, 20) || "member";
  let handle = base;
  let n = 0;
  while (await one(`select 1 from profiles where handle = $1`, [handle])) handle = `${base}${++n}`;
  await q(`insert into profiles (id, handle) values ($1,$2)`, [user!.id, handle]);
  await createSession(user!.id);
  redirect(`/verify?token=${token}&new=1`);
}

export async function signIn(form: FormData) {
  const lang = fd(form, "lang") || "ar";
  const parsedIn = parse(signInSchema, formObject(form));
  if (!parsedIn.ok) redirect(`/login?error=${encodeURIComponent(parsedIn.message)}`);
  const { email, password } = parsedIn.data;
  if (!(await rateLimit("signin", email, 5, 600))) {
    redirect(`/login?error=${encodeURIComponent(lang === "ar" ? "محاولات كتير. جرّب بعد ١٥ دقيقة." : "Too many attempts. Try again in 15 minutes.")}`);
  }
  const user = await one<{ id: string; password_hash: string; locked_until: string | null }>(
    `select id, password_hash, locked_until from app_users where email = $1`,
    [email]
  );
  if (user?.locked_until && new Date(user.locked_until) > new Date()) {
    redirect(`/login?error=${encodeURIComponent(lang === "ar" ? "الحساب مقفول مؤقتًا" : "Account temporarily locked")}`);
  }
  const ok = user ? await verifyPassword(password, user.password_hash) : false;
  if (!ok) {
    if (user) {
      const row = await one<{ failed_signins: number }>(
        `update app_users set failed_signins = failed_signins + 1,
           locked_until = case when failed_signins + 1 >= 5 then now() + interval '15 minutes' else locked_until end
         where id = $1 returning failed_signins`,
        [user.id]
      );
      if ((row?.failed_signins ?? 0) >= 5) {
        redirect(`/login?error=${encodeURIComponent("قفلنا الحساب ١٥ دقيقة بعد ٥ محاولات غلط")}`);
      }
    }
    redirect(`/login?error=${encodeURIComponent(lang === "ar" ? "الإيميل أو كلمة السر غلط" : "Wrong email or password")}`);
  }
  await q(`update app_users set failed_signins = 0, locked_until = null where id = $1`, [user!.id]);
  await q(`delete from sessions where expires_at < now()`);
  await createSession(user!.id);
  const profile = await one<{ is_complete: boolean }>(`select is_complete from profiles where id = $1`, [user!.id]);
  redirect(profile?.is_complete ? "/dashboard" : "/onboarding");
}

export async function signOut() {
  await destroySession();
  redirect("/");
}

export async function verifyEmail(form: FormData) {
  const token = fd(form, "token");
  const row = await one<{ id: string }>(
    `select id from app_users where verify_token = $1 and verify_token_expires_at > now()`,
    [token]
  );
  if (!row) redirect(`/verify?error=${encodeURIComponent("اللينك منتهي أو مستخدم")}`);
  await q(`update app_users set email_verified_at = now(), verify_token = null where id = $1`, [row!.id]);
  redirect("/onboarding");
}

export async function saveProfile(form: FormData) {
  const user = await requireUser();
  const lang = fd(form, "lang") || "ar";
  const back = fd(form, "next") || "/onboarding";
  const obj = formObject(form);
  const parsedProfile = parse(profileSchema, {
    ...obj,
    handle: String(obj.handle ?? "").toLowerCase(),
    skills: form.getAll("skills").map(String),
    goals: form.getAll("goals").map(String),
    open_to_collab: form.get("open_to_collab") === "on",
  });
  if (!parsedProfile.ok) redirect(`${back}?error=${encodeURIComponent(parsedProfile.message)}`);
  const handle = parsedProfile.data.handle;
  if (RESERVED.has(handle)) {
    redirect(`${back}?error=${encodeURIComponent("الاسم ده محجوز، اختار غيره")}`);
  }
  const taken = await one(`select id from profiles where handle = $1 and id <> $2`, [handle, user.id]);
  if (taken) redirect(`${back}?error=${encodeURIComponent(lang === "ar" ? "الاسم ده محجوز" : "That handle is taken")}`);
  const bio = fd(form, "bio");
  const skills = form.getAll("skills").map(String).filter(Boolean);
  await q(
    `update profiles set handle=$2, display_name=$3, headline=$4, bio=$5, open_to_collab=$6,
        goals=$7::text[], locale=$8, updated_at = now()
      where id = $1`,
    [
      user.id,
      handle,
      fd(form, "display_name") || null,
      fd(form, "headline") || null,
      bio,
      form.get("open_to_collab") === "on",
      form.getAll("goals").map(String),
      lang,
    ]
  );
  await q(`delete from profile_tags where profile_id = $1`, [user.id]);
  for (const slug of skills.slice(0, 8)) {
    await q(
      `insert into profile_tags (profile_id, tag_id) select $1, id from tags where slug = $2 on conflict do nothing`,
      [user.id, slug]
    );
  }
  await q(`update profiles set is_complete = (length(coalesce(bio,'')) >= 40 and (select count(*) from profile_tags where profile_id = $1) >= 1) where id = $1`, [user.id]);
  redirect(fd(form, "next") ? `${back}?saved=1` : "/dashboard");
}

async function ownedProject(id: string) {
  // Authorisation is decided in src/lib/authz.ts: owner or member, else 404.
  const { user, project, isOwner } = await requireMember(id);
  return { user, project, isOwner };
}

export async function createProject(form: FormData) {
  const user = await requireUser();
  const objP = formObject(form);
  const parsedProject = parse(projectSchema, { ...objP, tags: form.getAll("tags").map(String) });
  if (!parsedProject.ok) redirect(`/projects/new?error=${encodeURIComponent(parsedProject.message)}`);
  const name = parsedProject.data.name;
  const kind = parsedProject.data.kind;
  if (!(await rateLimit("project:create", user.id, 20, 86400))) redirect(`/projects/new?error=${encodeURIComponent("وصلت لحد المشاريع اليومي")}`);
  let slug = makeSlug(name);
  if (await one(`select 1 from projects where slug = $1`, [slug])) slug = `${slug}-${Math.random().toString(36).slice(2, 6)}`;
  const project = await one<{ id: string }>(
    `insert into projects (slug, owner_id, kind, category_id, project_type_id, name, tagline, description, body_lang, stage, status, website_url, repo_url, license, has_revenue)
     values ($1,$2,$3::project_kind,
       (select id from categories where slug = $4),
       (select id from project_types where slug = $5),
       $6,$7,$8,$9::content_lang,$10::project_stage,'draft',$11,$12,$13,$14)
     returning id`,
    [
      slug,
      user.id,
      kind,
      fd(form, "category") || "other",
      fd(form, "project_type") || "web",
      name,
      fd(form, "tagline"),
      fd(form, "description"),
      fd(form, "body_lang") || "ar",
      fd(form, "stage") || "idea",
      fd(form, "website_url") || null,
      fd(form, "repo_url") || null,
      fd(form, "license") || null,
      form.get("has_revenue") === "yes" ? true : form.get("has_revenue") === "no" ? false : null,
    ]
  );
  await q(`insert into project_members (project_id, profile_id, role) values ($1,$2,'owner') on conflict do nothing`, [project!.id, user.id]);
  for (const slugTag of form.getAll("tags").map(String).filter(Boolean).slice(0, 8)) {
    await q(`insert into project_tags (project_id, tag_id) select $1, id from tags where slug = $2 on conflict do nothing`, [project!.id, slugTag]);
  }
  redirect(`/dashboard?created=${project!.id}`);
}

export async function updateProject(form: FormData) {
  const id = fd(form, "id");
  const { isOwner } = await ownedProject(id);
  if (!isOwner) redirect("/dashboard");
  const name = fd(form, "name");
  const current = await one<any>(`select slug, status from projects where id = $1`, [id]);
  const newSlug = makeSlug(name);
  let slug = current!.slug;
  if (newSlug !== current!.slug && !(await one(`select 1 from projects where slug = $1`, [newSlug]))) {
    await q(`insert into project_slug_history (old_slug, project_id) values ($1,$2) on conflict do nothing`, [current!.slug, id]);
    slug = newSlug;
  }
  await q(
    `update projects set slug=$2, name=$3, tagline=$4, description=$5, kind=$6::project_kind,
       category_id=(select id from categories where slug=$7), project_type_id=(select id from project_types where slug=$8),
       stage=$9::project_stage, body_lang=$10::content_lang, website_url=$11, repo_url=$12, license=$13, updated_at=now()
     where id=$1`,
    [id, slug, name, fd(form, "tagline"), fd(form, "description"), fd(form, "kind"), fd(form, "category"), fd(form, "project_type"), fd(form, "stage"), fd(form, "body_lang"), fd(form, "website_url") || null, fd(form, "repo_url") || null, fd(form, "license") || null]
  );
  await q(`delete from project_tags where project_id = $1`, [id]);
  for (const slugTag of form.getAll("tags").map(String).filter(Boolean).slice(0, 8)) {
    await q(`insert into project_tags (project_id, tag_id) select $1, id from tags where slug = $2 on conflict do nothing`, [id, slugTag]);
  }
  revalidatePath("/dashboard");
  redirect(`/dashboard?updated=${id}`);
}

export async function publishProject(form: FormData) {
  const id = fd(form, "id");
  const { project, isOwner } = await ownedProject(id);
  if (!isOwner) redirect("/dashboard");
  const missing: string[] = [];
  if (!project.tagline || project.tagline.length < 10) missing.push("tagline");
  if (!project.description || project.description.length < 50) missing.push("description");
  if (project.kind === "open_source" && (!project.repo_url || !project.license)) missing.push("repo+license");
  if (missing.length) redirect(`/dashboard?error=${encodeURIComponent("ناقص: " + missing.join(", "))}`);
  if (!(await rateLimit("project:publish", isOwner ? project.owner_id : "x", 30, 86400))) {
    redirect(`/dashboard?error=${encodeURIComponent("نشر كتير في وقت قصير، جرّب بعد شوية")}`);
  }
  await q(`update projects set status='published', published_at = coalesce(published_at, now()), updated_at = now() where id=$1`, [id]);
  revalidatePath("/explore");
  redirect(`/dashboard?published=${id}`);
}

export async function unpublishProject(form: FormData) {
  const id = fd(form, "id");
  const { isOwner } = await ownedProject(id);
  if (!isOwner) redirect("/dashboard");
  await q(`update projects set status='draft', updated_at=now() where id=$1`, [id]);
  redirect("/dashboard");
}

export async function convertIdea(form: FormData) {
  const id = fd(form, "id");
  const { isOwner } = await ownedProject(id);
  if (!isOwner) redirect("/dashboard");
  await q(`update projects set kind='project', stage='prototype', updated_at=now() where id=$1`, [id]);
  redirect(`/dashboard?converted=${id}`);
}

export async function createOpportunity(form: FormData) {
  const id = fd(form, "project_id");
  const { isOwner } = await ownedProject(id);
  if (!isOwner) redirect("/dashboard");
  const parsedOpp = parse(opportunitySchema, { ...formObject(form), project_id: id });
  if (!parsedOpp.ok) {
    redirect(`/projects/${id}/opportunities?error=${encodeURIComponent(parsedOpp.message)}`);
  }
  const compensation = parsedOpp.data.compensation;
  const details = parsedOpp.data.compensation_details ?? "";
  await q(
    `insert into opportunities (project_id, created_by, role_title, kind, description, commitment, compensation, compensation_details, positions_total)
     values ($1,$2,$3,$4::opportunity_kind,$5,$6::commitment,$7::compensation,$8,$9)`,
    [id, (await requireUser()).id, fd(form, "role_title"), fd(form, "kind") || "contributor", fd(form, "description"), fd(form, "commitment") || "flexible", compensation, details || null, Math.max(1, Number(fd(form, "positions_total") || 1))]
  );
  redirect(`/projects/${id}/opportunities?created=1`);
}

export async function closeOpportunity(form: FormData) {
  const id = fd(form, "id");
  const opp = await one<any>(`select * from opportunities where id = $1`, [id]);
  if (!opp) redirect("/dashboard");
  const { isOwner } = await ownedProject(opp.project_id);
  if (!isOwner) redirect("/dashboard");
  await q(`update opportunities set status='closed', closed_at=now() where id=$1`, [id]);
  redirect(`/projects/${opp.project_id}/opportunities`);
}

export async function applyToOpportunity(form: FormData) {
  const user = await requireUser();
  const opportunityId = fd(form, "opportunity_id");
  const parsedApp = parse(applicationSchema, { opportunity_id: opportunityId, message: fd(form, "message") });
  const back = `/opportunity/${opportunityId}`;
  if (!parsedApp.ok) {
    redirect(`${back}?error=${encodeURIComponent(parsedApp.message)}`);
  }
  const message = parsedApp.data.message;
  const opp = await one<any>(`select o.*, p.slug from opportunities o join projects p on p.id = o.project_id where o.id = $1`, [opportunityId]);
  if (!opp || opp.status !== "open") redirect(`/explore?error=${encodeURIComponent("الفرصة دي مقفولة")}`);
  if (opp.created_by === user.id) redirect(`${back}?error=${encodeURIComponent("مش هينفع تقدّم على مشروعك")}`);
  const member = await one(`select 1 from project_members where project_id = $1 and profile_id = $2`, [opp.project_id, user.id]);
  if (member) redirect(`${back}?error=${encodeURIComponent("انت عضو في المشروع بالفعل")}`);
  if (!(await rateLimit("apply", user.id, 10, 86400))) redirect(`${back}?error=${encodeURIComponent("وصلت للحد اليومي للطلبات")}`);
  const existing = await one(`select id from applications where opportunity_id = $1 and applicant_id = $2 and status = 'submitted'`, [opportunityId, user.id]);
  if (existing) redirect(`${back}?error=${encodeURIComponent("عندك طلب مفتوح بالفعل")}`);
  await q(`insert into applications (opportunity_id, applicant_id, message) values ($1,$2,$3)`, [opportunityId, user.id, message]);
  await notifyQ(
    `insert into notifications (profile_id, kind, actor_id, subject_type, subject_id, data)
     values ($1,'application_received',$2,'opportunity',$3, jsonb_build_object('message', $4::text))`,
    [opp.created_by, user.id, opportunityId, message.slice(0, 120)]
  );
  redirect(`/opportunity/${opportunityId}?applied=1`);
}

export async function decideApplication(form: FormData) {
  const id = fd(form, "application_id");
  const decision = fd(form, "decision");
  const app = await one<any>(
    `select a.*, o.project_id, o.id as opp_id, o.role_title, o.positions_total, o.positions_filled, p.name as project_name
       from applications a join opportunities o on o.id = a.opportunity_id join projects p on p.id = o.project_id
      where a.id = $1`,
    [id]
  );
  if (!app) redirect("/dashboard");
  const { isOwner } = await ownedProject(app.project_id);
  if (!isOwner) redirect("/dashboard");
  if (app.status !== "submitted") redirect(`/projects/${app.project_id}/applications`);
  if (decision === "accept") {
    await q(`update applications set status='accepted', decided_by=$2, decided_at=now() where id=$1`, [id, (await requireUser()).id]);
    await q(
      `insert into project_members (project_id, profile_id, role, role_title) values ($1,$2,'member',$3) on conflict (project_id, profile_id) do nothing`,
      [app.project_id, app.applicant_id, app.role_title]
    );
    await q(`update opportunities set positions_filled = positions_filled + 1 where id=$1`, [app.opp_id]);
    await q(
      `update opportunities set status='closed', closed_at=now() where id=$1 and positions_filled >= positions_total`,
      [app.opp_id]
    );
    await notifyQ(
      `insert into notifications (profile_id, kind, actor_id, subject_type, subject_id, data)
       values ($1,'application_accepted',(select owner_id from projects where id=$2::uuid),'project',$2::text, jsonb_build_object('project', $3::text))`,
      [app.applicant_id, app.project_id, app.project_name]
    );
  } else {
    await q(`update applications set status='rejected', decided_by=$2, decided_at=now() where id=$1`, [id, (await requireUser()).id]);
    await notifyQ(
      `insert into notifications (profile_id, kind, actor_id, subject_type, subject_id, data)
       values ($1,'application_rejected',(select owner_id from projects where id=$2::uuid),'project',$2::text, jsonb_build_object('project', $3::text))`,
      [app.applicant_id, app.project_id, app.project_name]
    );
  }
  revalidatePath(`/projects/${app.project_id}/applications`);
  redirect(`/projects/${app.project_id}/applications`);
}

export async function withdrawApplication(form: FormData) {
  const user = await requireUser();
  const id = fd(form, "id");
  const app = await one<any>(`select * from applications where id = $1 and applicant_id = $2 and status = 'submitted'`, [id, user.id]);
  if (app) await q(`update applications set status='withdrawn' where id=$1`, [id]);
  redirect("/dashboard");
}

export async function postUpdate(form: FormData) {
  const user = await requireUser();
  const id = fd(form, "project_id");
  const { project } = await ownedProject(id);
  await q(`insert into project_updates (project_id, author_id, title, body) values ($1,$2,$3,$4)`, [
    id,
    user.id,
    fd(form, "title"),
    fd(form, "body"),
  ]);
  await q(`update projects set updated_at = now() where id = $1`, [id]);
  const followers = await q<{ profile_id: string }>(`select profile_id from project_followers where project_id = $1`, [id]);
  for (const f of followers) {
    await notifyQ(
      `insert into notifications (profile_id, kind, actor_id, subject_type, subject_id, data) values ($1,'project_update',$2,'project',$3, jsonb_build_object('project', $4::text))`,
      [f.profile_id, user.id, id, project.name]
    );
  }
  redirect(`/${project.kind === "open_source" ? "open-source" : project.kind === "startup" ? "startups" : project.kind === "idea" ? "ideas" : "projects"}/${project.slug}`);
}

export async function followProject(form: FormData) {
  const user = await requireUser();
  const id = fd(form, "id");
  const existing = await one(`select 1 from project_followers where project_id=$1 and profile_id=$2`, [id, user.id]);
  if (existing) {
    await q(`delete from project_followers where project_id=$1 and profile_id=$2`, [id, user.id]);
    await q(`update projects set follower_count = greatest(0, follower_count - 1) where id=$1`, [id]);
  } else {
    await q(`insert into project_followers (project_id, profile_id) values ($1,$2) on conflict do nothing`, [id, user.id]);
    await q(`update projects set follower_count = follower_count + 1 where id=$1`, [id]);
  }
  const p = await one<any>(`select kind, slug from projects where id=$1`, [id]);
  redirect(`/${p!.kind === "open_source" ? "open-source" : p!.kind === "startup" ? "startups" : p!.kind === "idea" ? "ideas" : "projects"}/${p!.slug}`);
}

export async function markNotificationsRead(form: FormData) {
  const user = await requireUser();
  const id = fd(form, "id");
  if (id) await q(`update notifications set read_at = now() where id = $1 and profile_id = $2`, [id, user.id]);
  else await q(`update notifications set read_at = now() where profile_id = $1 and read_at is null`, [user.id]);
  redirect("/notifications");
}

export async function leaveProject(form: FormData) {
  const user = await requireUser();
  const id = fd(form, "id");
  await q(`delete from project_members where project_id=$1 and profile_id=$2 and role='member'`, [id, user.id]);
  redirect("/dashboard");
}

export async function removeMember(form: FormData) {
  const id = fd(form, "project_id");
  const { isOwner } = await ownedProject(id);
  if (!isOwner) redirect("/dashboard");
  const profileId = fd(form, "profile_id");
  await q(`delete from project_members where project_id=$1 and profile_id=$2 and role='member'`, [id, profileId]);
  await notifyQ(
    `insert into notifications (profile_id, kind, actor_id, subject_type, subject_id, data) values ($1,'member_removed',(select owner_id from projects where id=$2::uuid),'project',$2::text,'{}')`,
    [profileId, id]
  );
  redirect(`/projects/${id}/applications`);
}

export async function createListing(form: FormData) {
  const user = await requireUser();
  const headline = fd(form, "headline");
  if (headline.length < 10) redirect(`/collaboration?error=${encodeURIComponent("اكتب عنوان واضح")}`);
  const listing = await one<{ id: string }>(
    `insert into collaboration_listings (profile_id, headline, pitch, intent, commitment)
     values ($1,$2,$3,$4::collab_intent,$5::commitment) returning id`,
    [user.id, headline, fd(form, "pitch"), fd(form, "intent") || "find_team", fd(form, "commitment") || "flexible"]
  );
  for (const slugTag of form.getAll("tags").map(String).filter(Boolean).slice(0, 6)) {
    await q(`insert into listing_tags (listing_id, tag_id) select $1, id from tags where slug=$2 on conflict do nothing`, [listing!.id, slugTag]);
  }
  redirect("/collaboration?created=1");
}

export async function reportContent(form: FormData) {
  const user = await requireUser();
  await q(`insert into reports (reporter_id, subject_type, subject_id, reason, details) values ($1,$2,$3,$4,$5)`, [
    user.id,
    fd(form, "subject_type"),
    fd(form, "subject_id"),
    fd(form, "reason") || "other",
    fd(form, "details") || null,
  ]);
  redirect(`${fd(form, "back") || "/"}?reported=1`);
}

export async function decideReport(form: FormData) {
  const user = await requireUser();
  if (user.role !== "admin" && user.role !== "moderator") redirect("/dashboard");
  const id = fd(form, "id");
  const decision = fd(form, "decision") === "dismissed" ? "dismissed" : "actioned";
  await q(`update reports set status = $2::report_status, handled_by = $3, handled_at = now() where id = $1 and status = 'open'`, [
    id,
    decision,
    user.id,
  ]);
  redirect("/admin?done=1");
}

export async function deleteAccount() {
  const user = await requireUser();
  await q(`update projects set status='draft' where owner_id=$1`, [user.id]);
  await q(`update applications set message='[محذوف]' where applicant_id=$1`, [user.id]);
  await q(`update profiles set status='deleted', handle = concat('deleted_', substr(id::text,1,8)), bio=null, headline=null, display_name=null where id=$1`, [user.id]);
  await q(`update app_users set email = concat('deleted+', id, '@majma3.local') where id=$1`, [user.id]);
  await destroySession();
  redirect("/");
}

export async function resendVerification(form: FormData) {
  const user = await requireUser();
  const lang = fd(form, "lang") || "ar";
  if (!(await rateLimit("verify:resend", user.id, 3, 3600))) {
    redirect(`/verify?error=${encodeURIComponent("استنى شوية قبل ما تطلب لينك جديد")}`);
  }
  const token = randomToken(24);
  await q(`update app_users set verify_token = $2, verify_token_expires_at = now() + interval '24 hours' where id = $1`, [user.id, token]);
  redirect(`/verify?token=${token}&new=1`);
}

export async function invitePerson(form: FormData) {
  const user = await requireUser();
  const projectId = fd(form, "project_id");
  const inviteeId = fd(form, "invitee_id");
  const back = fd(form, "back") || "/people";
  const { project } = await requireOwner(projectId);
  if (inviteeId === user.id) redirect(`${back}?error=${encodeURIComponent("مش هتعزم نفسك")}`);
  if (!(await rateLimit("invite", user.id, 20, 86400))) {
    redirect(`${back}?error=${encodeURIComponent("عزمت كتير في وقت قصير، جرّب بكرة")}`);
  }
  const already = await one(`select 1 from project_members where project_id = $1 and profile_id = $2`, [projectId, inviteeId]);
  if (already) redirect(`${back}?error=${encodeURIComponent("الشخص ده عضو في المشروع بالفعل")}`);
  const invitee = await one<{ handle: string }>(`select handle from profiles where id = $1 and status = 'active'`, [inviteeId]);
  if (!invitee) redirect(`${back}?error=${encodeURIComponent("مفيش بروفايل بالمعرّف ده")}`);
  const inserted = await one<{ id: string }>(
    `insert into invitations (project_id, inviter_id, invitee_id, role_title, message)
     values ($1,$2,$3,$4,$5)
     on conflict (project_id, invitee_id) where status = 'pending' do nothing
     returning id`,
    [projectId, user.id, inviteeId, fd(form, "role_title") || null, fd(form, "message") || null]
  );
  if (!inserted) redirect(`${back}?error=${encodeURIComponent("فيه دعوة مفتوحة للشخص ده بالفعل")}`);
  await notifyQ(
    `insert into notifications (profile_id, kind, actor_id, subject_type, subject_id, data)
     values ($1,'invitation_received',$2,'project',$3, jsonb_build_object('project', $4::text))`,
    [inviteeId, user.id, projectId, project.name]
  );
  redirect(`${back}?invited=1`);
}

export async function respondInvitation(form: FormData) {
  const user = await requireUser();
  const id = fd(form, "id");
  const decision = fd(form, "decision");
  const inv = await one<any>(
    `select i.*, p.name as project_name, p.owner_id from invitations i join projects p on p.id = i.project_id
      where i.id = $1 and i.invitee_id = $2 and i.status = 'pending'`,
    [id, user.id]
  );
  if (!inv) redirect("/dashboard");
  if (decision === "accept") {
    await q(`update invitations set status = 'accepted' where id = $1`, [id]);
    await q(
      `insert into project_members (project_id, profile_id, role, role_title) values ($1,$2,'member',$3)
       on conflict (project_id, profile_id) do nothing`,
      [inv.project_id, user.id, inv.role_title]
    );
    await q(`update projects set updated_at = now() where id = $1`, [inv.project_id]);
    await notifyQ(
      `insert into notifications (profile_id, kind, actor_id, subject_type, subject_id, data)
       values ($1,'invitation_accepted',$2,'project',$3, jsonb_build_object('project', $4::text))`,
      [inv.owner_id, user.id, inv.project_id, inv.project_name]
    );
  } else {
    await q(`update invitations set status = 'declined' where id = $1`, [id]);
    await notifyQ(
      `insert into notifications (profile_id, kind, actor_id, subject_type, subject_id, data)
       values ($1,'invitation_declined',$2,'project',$3, jsonb_build_object('project', $4::text))`,
      [inv.owner_id, user.id, inv.project_id, inv.project_name]
    );
  }
  redirect(decision === "accept" ? "/dashboard?joined=1" : "/dashboard?declined=1");
}

export async function updateMemberRole(form: FormData) {
  const projectId = fd(form, "project_id");
  const { isOwner } = await ownedProject(projectId);
  if (!isOwner) redirect("/dashboard");
  const profileId = fd(form, "profile_id");
  await q(`update project_members set role_title = $3 where project_id = $1 and profile_id = $2 and role = 'member'`, [
    projectId,
    profileId,
    fd(form, "role_title").slice(0, 80) || null,
  ]);
  await notifyQ(
    `insert into notifications (profile_id, kind, actor_id, subject_type, subject_id, data)
     values ($1,'role_changed',$2,'project',$3, jsonb_build_object('role', $4::text))`,
    [profileId, (await requireUser()).id, projectId, fd(form, "role_title").slice(0, 80)]
  );
  redirect(`/projects/${projectId}/applications`);
}

export async function closeListing(form: FormData) {
  const user = await requireUser();
  const id = fd(form, "id");
  await q(`update collaboration_listings set status = 'closed' where id = $1 and profile_id = $2`, [id, user.id]);
  redirect("/collaboration");
}

// Password reset. The link is shown in the page instead of emailed until a mail
// provider is wired to the deployment, the same way /verify does it today.
export async function requestPasswordReset(form: FormData) {
  const email = (fd(form, "email") || "").toLowerCase().trim();
  const lang = fd(form, "lang") || "ar";
  const ip = await clientIp();
  if (!(await rateLimit("reset:ip", ip, 10, 3600))) {
    redirect(`/forgot-password?error=${encodeURIComponent(lang === "ar" ? "محاولات كتير من نفس الجهاز، جرّب بعد شوية" : "Too many attempts from this device")}`);
  }
  if (!(await rateLimit("reset", email, 5, 3600))) {
    redirect(`/forgot-password?error=${encodeURIComponent(lang === "ar" ? "محاولات كتير، جرّب بعد شوية" : "Too many attempts, try again later")}`);
  }
  const u = await one<{ id: string }>(`select id from app_users where email = $1`, [email]);
  if (!u) redirect(`/forgot-password?sent=1`);
  const token = randomToken(24);
  await q(
    `update app_users set reset_token = $2, reset_token_expires_at = now() + interval '1 hour' where id = $1`,
    [u.id, token]
  );
  redirect(`/forgot-password?sent=1&token=${token}`);
}

export async function resetPassword(form: FormData) {
  const token = fd(form, "token");
  const password = fd(form, "password");
  const confirm = fd(form, "confirm");
  const lang = fd(form, "lang") || "ar";
  const back = `/reset-password?token=${encodeURIComponent(token)}`;
  const fail = (msg: string) => redirect(`${back}&error=${encodeURIComponent(msg)}`);
  if (!token) redirect(`/login?error=${encodeURIComponent(lang === "ar" ? "اللينك ناقص" : "Missing link")}`);
  if (password.length < 10) fail(lang === "ar" ? "كلمة السر ١٠ حروف على الأقل" : "Password must be at least 10 characters");
  if (password !== confirm) fail(lang === "ar" ? "الكلمتين مش زي بعض" : "The two passwords do not match");
  const u = await one<{ id: string }>(
    `select id from app_users where reset_token = $1 and reset_token_expires_at > now()`,
    [token]
  );
  if (!u) fail(lang === "ar" ? "اللينك ده انتهى أو اتستخدم قبل كده" : "This link is expired or already used");
  await q(
    `update app_users set password_hash = $2, reset_token = null, reset_token_expires_at = null,
        failed_signins = 0, locked_until = null where id = $1`,
    [u!.id, await hashPassword(password)]
  );
  await q(`delete from sessions where user_id = $1`, [u!.id]);
  redirect(`/login?reset=1`);
}

export async function changePassword(form: FormData) {
  const user = await requireUser();
  const lang = fd(form, "lang") || "ar";
  const current = fd(form, "current");
  const password = fd(form, "password");
  const confirm = fd(form, "confirm");
  const fail = (msg: string) => redirect(`/settings/account?error=${encodeURIComponent(msg)}`);
  const u = await one<{ password_hash: string }>(`select password_hash from app_users where id = $1`, [user.id]);
  if (!u || !(await verifyPassword(current, u.password_hash))) {
    fail(lang === "ar" ? "كلمة السر الحالية مش صح" : "Your current password is wrong");
  }
  if (password.length < 10) fail(lang === "ar" ? "كلمة السر ١٠ حروف على الأقل" : "Password must be at least 10 characters");
  if (password !== confirm) fail(lang === "ar" ? "الكلمتين مش زي بعض" : "The two passwords do not match");
  await q(`update app_users set password_hash = $2 where id = $1`, [user.id, await hashPassword(password)]);
  await q(`delete from sessions where user_id = $1 and id <> (select id from sessions where user_id = $1 order by expires_at desc limit 1)`, [user.id]);
  redirect(`/settings/account?saved=1`);
}

export async function changeEmail(form: FormData) {
  const user = await requireUser();
  const lang = fd(form, "lang") || "ar";
  const email = (fd(form, "email") || "").toLowerCase().trim();
  const fail = (msg: string) => redirect(`/settings/account?error=${encodeURIComponent(msg)}`);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) fail(lang === "ar" ? "اكتب إيميل صح" : "Enter a valid email");
  const taken = await one(`select id from app_users where email = $1 and id <> $2`, [email, user.id]);
  if (taken) fail(lang === "ar" ? "الإيميل ده مستخدم بالفعل" : "That email is already registered");
  const token = randomToken(24);
  await q(
    `update app_users set email = $2, email_verified_at = null, verify_token = $3,
        verify_token_expires_at = now() + interval '24 hours' where id = $1`,
    [user.id, email, token]
  );
  redirect(`/settings/account?email_sent=1&token=${token}`);
}
