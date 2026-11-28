-- Supabase only. Do not run this file on plain Postgres.
-- It expects auth.uid() from Supabase Auth.
-- The anon key may ship in the front end. The service role key must never ship.

alter table project enable row level security;
alter table workspace enable row level security;
alter table public_claim enable row level security;

create policy project_read on project for select using (true);

create policy workspace_own on workspace
  for all
  using (owner_id = (select auth.uid())::text)
  with check (owner_id = (select auth.uid())::text);

create policy claims_read on public_claim for select using (true);

create policy claims_insert on public_claim
  for insert
  with check (owner_id = (select auth.uid())::text);

create policy claims_update on public_claim
  for update
  using (owner_id = (select auth.uid())::text)
  with check (owner_id = (select auth.uid())::text);

grant select on project, public_claim to anon, authenticated;
grant select, insert, update, delete on workspace to authenticated;
grant insert, update on public_claim to authenticated;
