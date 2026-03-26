create type user_role as enum ('public', 'subscriber', 'admin');
create type subscription_plan as enum ('monthly', 'yearly');
create type subscription_status as enum ('active', 'inactive', 'canceled', 'past_due');
create type draw_mode as enum ('random', 'algorithmic');
create type draw_status as enum ('draft', 'simulated', 'published');
create type review_status as enum ('pending', 'approved', 'rejected');
create type payout_status as enum ('pending', 'paid');

create table if not exists users (
  id uuid primary key,
  email text unique not null,
  full_name text,
  role user_role not null default 'subscriber',
  created_at timestamptz not null default now()
);

create table if not exists subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  plan subscription_plan not null,
  status subscription_status not null default 'inactive',
  renewal_date date,
  stripe_customer_id text,
  stripe_subscription_id text,
  created_at timestamptz not null default now()
);

create table if not exists charities (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  description text,
  image_url text,
  events text,
  is_featured boolean not null default false
);

create table if not exists user_charity_preferences (
  user_id uuid primary key references users(id) on delete cascade,
  charity_id uuid not null references charities(id),
  contribution_percent numeric(5,2) not null check (contribution_percent >= 10 and contribution_percent <= 100)
);

create table if not exists scores (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  score int not null check (score between 1 and 45),
  played_at date not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_scores_user_played_at on scores(user_id, played_at desc);

create table if not exists draws (
  id uuid primary key default gen_random_uuid(),
  draw_month int not null check (draw_month between 1 and 12),
  draw_year int not null,
  mode draw_mode not null default 'random',
  status draw_status not null default 'draft',
  draw_numbers int[] not null default '{}',
  simulated_numbers int[] not null default '{}',
  published_at timestamptz
);

create unique index if not exists idx_draw_month_year on draws(draw_month, draw_year);

create table if not exists draw_entries (
  id uuid primary key default gen_random_uuid(),
  draw_id uuid not null references draws(id) on delete cascade,
  user_id uuid not null references users(id) on delete cascade,
  eligible_numbers int[] not null
);

create table if not exists prize_pools (
  draw_id uuid primary key references draws(id) on delete cascade,
  total_pool numeric(12,2) not null,
  pool_5 numeric(12,2) not null,
  pool_4 numeric(12,2) not null,
  pool_3 numeric(12,2) not null,
  rollover_in numeric(12,2) not null default 0,
  rollover_out numeric(12,2) not null default 0
);

create table if not exists draw_results (
  id uuid primary key default gen_random_uuid(),
  draw_id uuid not null references draws(id) on delete cascade,
  user_id uuid not null references users(id) on delete cascade,
  match_count int not null check (match_count between 0 and 5),
  prize_amount numeric(12,2) not null default 0
);

create table if not exists winner_proofs (
  id uuid primary key default gen_random_uuid(),
  draw_result_id uuid not null references draw_results(id) on delete cascade,
  file_url text not null,
  review_status review_status not null default 'pending',
  reviewed_by uuid references users(id),
  reviewed_at timestamptz,
  rejection_reason text
);

create table if not exists payouts (
  id uuid primary key default gen_random_uuid(),
  draw_result_id uuid not null references draw_results(id) on delete cascade,
  status payout_status not null default 'pending',
  paid_at timestamptz,
  notes text
);

create table if not exists donations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete set null,
  charity_id uuid not null references charities(id),
  amount numeric(12,2) not null check (amount > 0),
  source text not null check (source in ('subscription', 'independent')),
  created_at timestamptz not null default now()
);

create table if not exists webhook_events (
  id uuid primary key default gen_random_uuid(),
  provider text not null check (provider in ('stripe')),
  event_id text not null unique,
  event_type text not null,
  payload jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists notification_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  channel text not null check (channel in ('email')),
  template text not null,
  status text not null check (status in ('queued', 'sent', 'failed')),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table users enable row level security;
alter table subscriptions enable row level security;
alter table charities enable row level security;
alter table user_charity_preferences enable row level security;
alter table scores enable row level security;
alter table draws enable row level security;
alter table draw_entries enable row level security;
alter table prize_pools enable row level security;
alter table draw_results enable row level security;
alter table winner_proofs enable row level security;
alter table payouts enable row level security;
alter table donations enable row level security;
alter table webhook_events enable row level security;
alter table notification_logs enable row level security;

drop policy if exists users_self_read on users;
drop policy if exists users_self_update on users;
drop policy if exists scores_self_all on scores;
drop policy if exists subscriptions_self_read on subscriptions;
drop policy if exists user_charity_self_all on user_charity_preferences;
drop policy if exists draw_entries_self_read on draw_entries;
drop policy if exists draw_results_self_read on draw_results;
drop policy if exists winner_proofs_self_all on winner_proofs;
drop policy if exists donations_self_all on donations;
drop policy if exists charities_public_read on charities;
drop policy if exists draws_public_read on draws;
drop policy if exists notification_logs_self_read on notification_logs;

create policy "users_self_read" on users
for select using (auth.uid() = id);

create policy "users_self_update" on users
for update using (auth.uid() = id);

create policy "scores_self_all" on scores
for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "subscriptions_self_read" on subscriptions
for select using (auth.uid() = user_id);

create policy "user_charity_self_all" on user_charity_preferences
for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "draw_entries_self_read" on draw_entries
for select using (auth.uid() = user_id);

create policy "draw_results_self_read" on draw_results
for select using (auth.uid() = user_id);

create policy "winner_proofs_self_all" on winner_proofs
for all using (
  exists (
    select 1
    from draw_results dr
    where dr.id = winner_proofs.draw_result_id
      and dr.user_id = auth.uid()
  )
) with check (
  exists (
    select 1
    from draw_results dr
    where dr.id = winner_proofs.draw_result_id
      and dr.user_id = auth.uid()
  )
);

create policy "donations_self_all" on donations
for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "charities_public_read" on charities
for select using (true);

create policy "draws_public_read" on draws
for select using (true);

create policy "notification_logs_self_read" on notification_logs
for select using (auth.uid() = user_id);

create or replace function add_score_with_rolling_limit(p_user_id uuid, p_score int, p_played_at date)
returns setof scores
language plpgsql
as $$
begin
  if p_score < 1 or p_score > 45 then
    raise exception 'Score must be between 1 and 45';
  end if;

  insert into scores (user_id, score, played_at)
  values (p_user_id, p_score, p_played_at);

  delete from scores
  where id in (
    select id
    from scores
    where user_id = p_user_id
    order by played_at desc, created_at desc
    offset 5
  );

  return query
  select *
  from scores
  where user_id = p_user_id
  order by played_at desc, created_at desc
  limit 5;
end;
$$;
