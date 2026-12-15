-- 002: integrity constraints and the indexes the queries actually use. Idempotent.
do $$ begin
  alter table profiles add constraint profiles_handle_format check (handle ~ '^[a-z0-9_]{3,30}$') not valid;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table profiles add constraint profiles_bio_len check (bio is null or length(bio) between 1 and 600) not valid;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table projects add constraint projects_name_len check (length(name) between 2 and 80) not valid;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table projects add constraint projects_tagline_len check (length(tagline) between 1 and 120) not valid;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table projects add constraint projects_description_len check (length(description) between 1 and 20000) not valid;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table projects add constraint projects_published_needs_time check (status <> 'published' or published_at is not null) not valid;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table projects add constraint projects_open_source_needs_repo check (kind <> 'open_source' or (repo_url is not null and license is not null)) not valid;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table opportunities add constraint opp_positions_range check (positions_total between 1 and 20) not valid;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table opportunities add constraint opp_positions_not_over check (positions_filled between 0 and positions_total) not valid;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table opportunities add constraint opp_status_values check (status in ('open','closed')) not valid;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table applications add constraint applications_message_len check (length(message) between 50 and 1500) not valid;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table collaboration_listings add constraint listings_status_values check (status in ('draft','published','closed')) not valid;
exception when duplicate_object then null; end $$;

alter table profiles validate constraint profiles_handle_format;
alter table profiles validate constraint profiles_bio_len;
alter table projects validate constraint projects_name_len;
alter table projects validate constraint projects_tagline_len;
alter table projects validate constraint projects_description_len;
alter table projects validate constraint projects_published_needs_time;
alter table projects validate constraint projects_open_source_needs_repo;
alter table opportunities validate constraint opp_positions_range;
alter table opportunities validate constraint opp_positions_not_over;
alter table opportunities validate constraint opp_status_values;
alter table applications validate constraint applications_message_len;
alter table collaboration_listings validate constraint listings_status_values;

create unique index if not exists invitations_one_pending on invitations (project_id, invitee_id) where status = 'pending';
create index if not exists project_tags_tag_idx on project_tags (tag_id);
create index if not exists profile_tags_tag_idx on profile_tags (tag_id);
create index if not exists projects_status_updated_idx on projects (status, updated_at desc);
create index if not exists sessions_expires_idx on sessions (expires_at);
create index if not exists app_users_verify_token_idx on app_users (verify_token);
create index if not exists opportunities_created_by_idx on opportunities (created_by);
create index if not exists applications_decided_by_idx on applications (decided_by);
