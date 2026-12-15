-- Majma3 v1 schema (public). Identity lives in app_users (self-hosted sessions).
create extension if not exists citext;
create extension if not exists pg_trgm;

do $$ begin
  create type project_kind as enum ('project','idea','open_source','startup');
exception when duplicate_object then null; end $$;
do $$ begin
  create type project_stage as enum ('idea','prototype','mvp','launched','growing');
exception when duplicate_object then null; end $$;
do $$ begin
  create type project_status as enum ('draft','published','archived','removed');
exception when duplicate_object then null; end $$;
do $$ begin
  create type content_lang as enum ('ar','en','mixed');
exception when duplicate_object then null; end $$;
do $$ begin
  create type member_role as enum ('owner','member');
exception when duplicate_object then null; end $$;
do $$ begin
  create type opportunity_kind as enum ('co_founder','core_team','contributor','volunteer','freelancer','business_partner','mentor');
exception when duplicate_object then null; end $$;
do $$ begin
  create type commitment as enum ('few_hours_week','part_time','full_time','flexible');
exception when duplicate_object then null; end $$;
do $$ begin
  create type compensation as enum ('unpaid','equity','paid','open_to_discussion');
exception when duplicate_object then null; end $$;
do $$ begin
  create type application_status as enum ('submitted','withdrawn','accepted','rejected','expired');
exception when duplicate_object then null; end $$;
do $$ begin
  create type invitation_status as enum ('pending','accepted','declined','expired');
exception when duplicate_object then null; end $$;
do $$ begin
  create type collab_intent as enum ('join_project','find_team','offer_skill');
exception when duplicate_object then null; end $$;
do $$ begin
  create type tag_kind as enum ('skill','interest','technology');
exception when duplicate_object then null; end $$;
do $$ begin
  create type profile_role as enum ('member','moderator','admin');
exception when duplicate_object then null; end $$;
do $$ begin
  create type account_status as enum ('active','suspended','deleted');
exception when duplicate_object then null; end $$;
do $$ begin
  create type report_status as enum ('open','reviewed','actioned','dismissed');
exception when duplicate_object then null; end $$;

-- Arabic normalisation: strips diacritics/tatweel, unifies hamza, taa marbuta, alef maqsura.
create or replace function ar_normalize(t text) returns text
language sql immutable as $$
  select translate(
    regexp_replace(lower(coalesce(t, '')), '[\u064B-\u065F\u0670\u0640]', '', 'g'),
    'أإآٱةىؤئ', 'ااااهيوي'
  )
$$;

create table if not exists app_users (
  id uuid primary key default gen_random_uuid(),
  email citext unique not null,
  password_hash text not null,
  email_verified_at timestamptz,
  verify_token text,
  verify_token_expires_at timestamptz,
  reset_token text,
  reset_token_expires_at timestamptz,
  failed_signins int not null default 0,
  locked_until timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists sessions (
  id text primary key,
  user_id uuid not null references app_users(id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);
create index if not exists sessions_user_idx on sessions(user_id);

create table if not exists profiles (
  id uuid primary key references app_users(id) on delete cascade,
  handle citext unique not null,
  display_name text,
  headline text,
  bio text,
  avatar_url text,
  country text,
  city text,
  experience_level int,
  open_to_collab boolean not null default false,
  goals text[] not null default '{}',
  locale text not null default 'ar',
  role profile_role not null default 'member',
  status account_status not null default 'active',
  is_complete boolean not null default false,
  last_active_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists tags (
  id serial primary key,
  kind tag_kind not null,
  slug citext unique not null,
  name_ar text not null,
  name_en text not null,
  is_approved boolean not null default true,
  usage_count int not null default 0
);

create table if not exists profile_tags (
  profile_id uuid not null references profiles(id) on delete cascade,
  tag_id int not null references tags(id) on delete cascade,
  level smallint,
  primary key (profile_id, tag_id)
);

create table if not exists categories (
  id serial primary key,
  slug citext unique not null,
  name_ar text not null,
  name_en text not null,
  sort int not null default 0
);

create table if not exists project_types (
  id serial primary key,
  slug citext unique not null,
  name_ar text not null,
  name_en text not null,
  sort int not null default 0
);

create table if not exists projects (
  id uuid primary key default gen_random_uuid(),
  slug citext unique not null,
  owner_id uuid not null references profiles(id) on delete cascade,
  kind project_kind not null,
  category_id int references categories(id),
  project_type_id int references project_types(id),
  name text not null,
  tagline text not null,
  description text not null,
  body_lang content_lang not null default 'ar',
  cover_url text,
  website_url text,
  repo_url text,
  license text,
  stage project_stage not null default 'idea',
  has_revenue boolean,
  status project_status not null default 'draft',
  is_example boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  view_count int not null default 0,
  follower_count int not null default 0,
  search_text text generated always as (
    ar_normalize(name || ' ' || tagline || ' ' || description)
  ) stored
);
create index if not exists projects_status_pub_idx on projects (status, published_at desc);
create index if not exists projects_kind_idx on projects (kind, status, published_at desc);
create index if not exists projects_search_trgm on projects using gin (search_text gin_trgm_ops);
create index if not exists projects_owner_idx on projects (owner_id);

create table if not exists project_tags (
  project_id uuid not null references projects(id) on delete cascade,
  tag_id int not null references tags(id) on delete cascade,
  primary key (project_id, tag_id)
);

create table if not exists project_slug_history (
  old_slug citext primary key,
  project_id uuid not null references projects(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists project_members (
  project_id uuid not null references projects(id) on delete cascade,
  profile_id uuid not null references profiles(id) on delete cascade,
  role member_role not null default 'member',
  role_title text,
  joined_at timestamptz not null default now(),
  primary key (project_id, profile_id)
);
create index if not exists project_members_profile_idx on project_members (profile_id);

create table if not exists opportunities (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  created_by uuid not null references profiles(id) on delete cascade,
  role_title text not null,
  kind opportunity_kind not null,
  description text not null,
  commitment commitment not null,
  compensation compensation not null,
  compensation_details text,
  positions_total int not null default 1,
  positions_filled int not null default 0,
  status text not null default 'open',
  created_at timestamptz not null default now(),
  closed_at timestamptz,
  constraint comp_details_required check (
    (compensation in ('paid','equity') and compensation_details is not null and length(compensation_details) > 0)
    or compensation in ('unpaid','open_to_discussion')
  )
);
create index if not exists opportunities_project_idx on opportunities (project_id, status);
create index if not exists opportunities_open_idx on opportunities (status, created_at desc);

create table if not exists opportunity_tags (
  opportunity_id uuid not null references opportunities(id) on delete cascade,
  tag_id int not null references tags(id) on delete cascade,
  primary key (opportunity_id, tag_id)
);

create table if not exists applications (
  id uuid primary key default gen_random_uuid(),
  opportunity_id uuid not null references opportunities(id) on delete cascade,
  applicant_id uuid not null references profiles(id) on delete cascade,
  message text not null,
  status application_status not null default 'submitted',
  decided_by uuid references profiles(id),
  decided_at timestamptz,
  created_at timestamptz not null default now()
);
create unique index if not exists applications_one_active on applications (opportunity_id, applicant_id) where status = 'submitted';
create index if not exists applications_opp_idx on applications (opportunity_id, status);
create index if not exists applications_applicant_idx on applications (applicant_id, created_at desc);

create table if not exists invitations (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  inviter_id uuid not null references profiles(id) on delete cascade,
  invitee_id uuid not null references profiles(id) on delete cascade,
  role_title text,
  message text,
  status invitation_status not null default 'pending',
  created_at timestamptz not null default now()
);
create index if not exists invitations_invitee_idx on invitations (invitee_id, status);

create table if not exists project_updates (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  author_id uuid not null references profiles(id) on delete cascade,
  title text not null,
  body text not null,
  created_at timestamptz not null default now()
);
create index if not exists project_updates_project_idx on project_updates (project_id, created_at desc);

create table if not exists project_followers (
  project_id uuid not null references projects(id) on delete cascade,
  profile_id uuid not null references profiles(id) on delete cascade,
  primary key (project_id, profile_id)
);

create table if not exists collaboration_listings (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references profiles(id) on delete cascade,
  headline text not null,
  pitch text not null,
  intent collab_intent not null,
  commitment commitment not null,
  status text not null default 'published',
  created_at timestamptz not null default now()
);
create index if not exists collab_status_idx on collaboration_listings (status, created_at desc);

create table if not exists listing_tags (
  listing_id uuid not null references collaboration_listings(id) on delete cascade,
  tag_id int not null references tags(id) on delete cascade,
  primary key (listing_id, tag_id)
);

create table if not exists notifications (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references profiles(id) on delete cascade,
  kind text not null,
  actor_id uuid references profiles(id) on delete set null,
  subject_type text,
  subject_id text,
  data jsonb not null default '{}',
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists notifications_profile_idx on notifications (profile_id, read_at, created_at desc);

create table if not exists reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references profiles(id) on delete cascade,
  subject_type text not null,
  subject_id text not null,
  reason text not null,
  details text,
  status report_status not null default 'open',
  handled_by uuid references profiles(id),
  handled_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists reports_status_idx on reports (status, created_at);

create table if not exists blocks (
  blocker_id uuid not null references profiles(id) on delete cascade,
  blocked_id uuid not null references profiles(id) on delete cascade,
  primary key (blocker_id, blocked_id)
);

create table if not exists rate_limits (
  bucket text primary key,
  window_start timestamptz not null,
  count int not null default 0
);

create table if not exists reserved_handles (handle citext primary key);
