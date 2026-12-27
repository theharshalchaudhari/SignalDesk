create table if not exists public.endpoint_status (
  project_id text not null,
  endpoint_id text not null,
  status text not null check (status in ('healthy', 'degraded', 'down', 'unknown')),
  response_time_ms integer,
  status_code integer,
  error_message text,
  checked_at timestamptz not null,
  updated_at timestamptz not null default now(),
  primary key (project_id, endpoint_id)
);

create index if not exists endpoint_status_checked_at_idx
  on public.endpoint_status (checked_at desc);

alter table public.endpoint_status enable row level security;

revoke all on table public.endpoint_status from anon, authenticated;
grant all on table public.endpoint_status to service_role;

create or replace function public.set_endpoint_status_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists endpoint_status_updated_at on public.endpoint_status;
create trigger endpoint_status_updated_at
before update on public.endpoint_status
for each row execute function public.set_endpoint_status_updated_at();
