import { q, one } from "./db";
import { searchTerms } from "./arabic";

export type ProjectCard = {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  kind: "project" | "idea" | "open_source" | "startup";
  stage: string;
  status: string;
  body_lang: string;
  published_at: string | null;
  updated_at: string;
  view_count: number;
  follower_count: number;
  category_name_ar: string | null;
  category_name_en: string | null;
  type_name_ar: string | null;
  type_name_en: string | null;
  owner_handle: string;
  owner_name: string | null;
  open_roles: number;
  member_count: number;
};

const CARD_FIELDS = `
  p.id, p.slug, p.name, p.tagline, p.kind, p.stage, p.status, p.body_lang,
  p.published_at, p.updated_at, p.view_count, p.follower_count,
  c.name_ar as category_name_ar, c.name_en as category_name_en,
  t.name_ar as type_name_ar, t.name_en as type_name_en,
  pr.handle as owner_handle, pr.display_name as owner_name,
  (select count(*)::int from opportunities o where o.project_id = p.id and o.status = 'open') as open_roles,
  (select count(*)::int from project_members m where m.project_id = p.id) as member_count
`;

export type ExploreFilters = {
  kind?: string;
  category?: string;
  type?: string;
  stage?: string;
  skill?: string;
  hasOpen?: boolean;
  q?: string;
  sort?: "latest" | "activity";
  limit?: number;
  cursor?: string;
};

export async function exploreProjects(f: ExploreFilters): Promise<{ items: ProjectCard[]; nextCursor: string | null }> {
  const where: string[] = ["p.status = 'published'"];
  const params: any[] = [];
  const add = (sql: string, value: any) => {
    params.push(value);
    where.push(sql.replace("$?", `$${params.length}`));
  };
  if (f.kind) add("p.kind = $?::project_kind", f.kind);
  if (f.stage) add("p.stage = $?::project_stage", f.stage);
  if (f.category) add("c.slug = $?", f.category);
  if (f.type) add("t.slug = $?", f.type);
  if (f.hasOpen) where.push("exists (select 1 from opportunities o where o.project_id = p.id and o.status = 'open')");
  if (f.skill)
    where.push(
      `exists (select 1 from project_tags pt join tags tg on tg.id = pt.tag_id where pt.project_id = p.id and tg.slug = ${(() => {
        params.push(f.skill);
        return `$${params.length}`;
      })()})`
    );
  const terms = f.q ? searchTerms(f.q) : [];
  for (const term of terms) {
    params.push(`%${term}%`);
    where.push(`p.search_text like $${params.length}`);
  }
  const order =
    f.sort === "activity"
      ? "greatest(p.published_at, p.updated_at) desc"
      : "p.published_at desc nulls last";
  const limit = Math.min(Math.max(f.limit ?? 12, 1), 48);
  if (f.cursor) {
    params.push(f.cursor);
    where.push(`p.published_at < $${params.length}`);
  }
  params.push(limit + 1);
  const rows = await q<ProjectCard>(
    `select ${CARD_FIELDS}
       from projects p
       join profiles pr on pr.id = p.owner_id
       left join categories c on c.id = p.category_id
       left join project_types t on t.id = p.project_type_id
      where ${where.join(" and ")}
      order by ${order}
      limit $${params.length}`,
    params
  );
  const items = rows.slice(0, limit);
  return {
    items,
    nextCursor: rows.length > limit ? items[items.length - 1].published_at : null,
  };
}

export async function projectBySlug(slug: string) {
  return one<any>(
    `select p.*, pr.handle as owner_handle, pr.display_name as owner_name, pr.bio as owner_bio,
            c.name_ar as category_name_ar, c.name_en as category_name_en, c.slug as category_slug,
            t.name_ar as type_name_ar, t.name_en as type_name_en, t.slug as type_slug
       from projects p
       join profiles pr on pr.id = p.owner_id
       left join categories c on c.id = p.category_id
       left join project_types t on t.id = p.project_type_id
      where p.slug = $1`,
    [slug]
  );
}

export async function projectById(id: string) {
  return one<any>(`select * from projects where id = $1`, [id]);
}

export async function projectTags(projectId: string) {
  return q<{ slug: string; name_ar: string; name_en: string }>(
    `select tg.slug, tg.name_ar, tg.name_en from project_tags pt join tags tg on tg.id = pt.tag_id where pt.project_id = $1 order by tg.name_ar`,
    [projectId]
  );
}

export async function projectMembers(projectId: string) {
  return q<any>(
    `select m.role, m.role_title, m.joined_at, pr.handle, pr.display_name, pr.headline, pr.id
       from project_members m join profiles pr on pr.id = m.profile_id
      where m.project_id = $1 order by m.role, m.joined_at`,
    [projectId]
  );
}

export async function projectOpportunities(projectId: string, onlyOpen = false) {
  return q<any>(
    `select o.*, (select count(*)::int from applications a where a.opportunity_id = o.id and a.status = 'submitted') as application_count,
            (select coalesce(json_agg(tg.name_ar) filter (where tg.id is not null), '[]') from opportunity_tags ot join tags tg on tg.id = ot.tag_id where ot.opportunity_id = o.id) as tags
       from opportunities o
      where o.project_id = $1 ${onlyOpen ? "and o.status = 'open'" : ""}
      order by o.created_at desc`,
    [projectId]
  );
}

export async function projectUpdates(projectId: string) {
  return q<any>(
    `select u.*, pr.handle, pr.display_name from project_updates u join profiles pr on pr.id = u.author_id
      where u.project_id = $1 order by u.created_at desc limit 20`,
    [projectId]
  );
}

export async function myApplicationFor(opportunityId: string, profileId: string) {
  return one<any>(
    `select * from applications where opportunity_id = $1 and applicant_id = $2 and status in ('submitted','accepted') order by created_at desc limit 1`,
    [opportunityId, profileId]
  );
}

export async function taxonomies() {
  const [categories, types] = await Promise.all([
    q<any>(`select * from categories order by sort, name_ar`),
    q<any>(`select * from project_types order by sort, name_ar`),
  ]);
  return { categories, types };
}

export async function peopleList(f: { q?: string; skill?: string; open?: boolean; limit?: number }) {
  const where = ["p.status = 'active'", "p.is_complete = true"];
  const params: any[] = [];
  if (f.open) where.push("p.open_to_collab = true");
  if (f.skill) {
    params.push(f.skill);
    where.push(
      `exists (select 1 from profile_tags pt join tags tg on tg.id = pt.tag_id where pt.profile_id = p.id and tg.slug = $${params.length})`
    );
  }
  if (f.q) {
    params.push(`%${f.q}%`);
    where.push(`(p.handle ilike $${params.length} or p.display_name ilike $${params.length} or p.headline ilike $${params.length})`);
  }
  params.push(Math.min(f.limit ?? 24, 48));
  return q<any>(
    `select p.id, p.handle, p.display_name, p.headline, p.open_to_collab, p.country,
            coalesce((select json_agg(tg.name_ar order by tg.usage_count desc) from profile_tags pt join tags tg on tg.id = pt.tag_id where pt.profile_id = p.id), '[]') as skills
       from profiles p
      where ${where.join(" and ")}
      order by p.last_active_at desc
      limit $${params.length}`,
    params
  );
}

export async function projectActivity(projectId: string) {
  return q<any>(
    `select 'update'::text as kind, u.created_at as at, u.title as label, pr.handle, u.id::text as ref
       from project_updates u join profiles pr on pr.id = u.author_id where u.project_id = $1
     union all
     select 'member'::text, m.joined_at, coalesce(m.role_title, ''), pr.handle, m.profile_id::text
       from project_members m join profiles pr on pr.id = m.profile_id where m.project_id = $1
     union all
     select 'role'::text, o.created_at, o.role_title, pr.handle, o.id::text
       from opportunities o join profiles pr on pr.id = o.created_by where o.project_id = $1
     union all
     select 'role_closed'::text, o.closed_at, o.role_title, pr.handle, o.id::text
       from opportunities o join profiles pr on pr.id = o.created_by where o.project_id = $1 and o.closed_at is not null
     order by at desc
     limit 40`,
    [projectId]
  );
}

export async function myOwnedProjects(profileId: string) {
  return q<{ id: string; name: string; kind: string }>(
    `select id, name, kind from projects where owner_id = $1 and status = 'published' order by updated_at desc`,
    [profileId]
  );
}
