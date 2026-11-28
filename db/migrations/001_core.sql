-- Izindlela core schema. Standard Postgres. No Supabase-only types.
-- Access control is intentionally not enabled here.
-- Supabase row level security lives in db/supabase/002_rls.sql.
-- A sovereign deployment should add its own roles and grants before exposing the database.
-- Do not store model API keys in workspace.document.

begin;

create table if not exists project (
  id text primary key,
  title text not null,
  question text not null,
  example boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists workspace (
  project_id text not null references project (id) on delete cascade,
  owner_id text not null,
  document jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (project_id, owner_id),
  constraint workspace_document_object check (jsonb_typeof(document) = 'object')
);

comment on column workspace.document is
  'One person’s working state for a project. Must not contain model API keys.';

create table if not exists public_claim (
  id text primary key,
  project_id text not null references project (id) on delete cascade,
  statement text not null,
  called_on date not null,
  horizon text not null,
  confidence text,
  structure text not null check (structure in ('stable', 'unstable')),
  outcome text not null check (outcome in ('open', 'borne-out', 'partial', 'not-borne-out', 'withdrawn')),
  outcome_note text not null default '',
  author_label text not null,
  example boolean not null default false,
  owner_id text,
  created_at timestamptz not null default now(),
  constraint confidence_vocabulary check (
    confidence is null or confidence in ('low', 'moderate', 'high')
  ),
  constraint confidence_only_when_stable check (
    structure = 'stable' or confidence is null
  )
);

comment on table public_claim is
  'The public ledger. Confidence is allowed only where structure is stable.';

create index if not exists public_claim_project_idx on public_claim (project_id, called_on desc);

create or replace function set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists workspace_updated on workspace;
create trigger workspace_updated
before update on workspace
for each row execute function set_updated_at();

insert into project (id, title, question, example)
values (
  'sa-2040',
  'South Africa 2040: inclusive growth pathways',
  'What would have to be true, between now and 2040, for South Africa to widen decent work and shared prosperity without exhausting its social compact or its ecological base?',
  true
)
on conflict (id) do nothing;

commit;
