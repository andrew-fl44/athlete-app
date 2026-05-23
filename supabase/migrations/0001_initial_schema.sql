-- Track Journal MVP schema
-- Run this file in Supabase SQL Editor or with `supabase db push`.

create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique,
  avatar_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.training_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null,
  notes text,
  tags text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.exercises (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.training_sessions(id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  order_index integer not null default 0 check (order_index >= 0),
  metric_types text[] not null default '{}',
  created_at timestamptz not null default now()
);

create table if not exists public.sets (
  id uuid primary key default gen_random_uuid(),
  exercise_id uuid not null references public.exercises(id) on delete cascade,
  set_number integer not null check (set_number > 0),
  created_at timestamptz not null default now(),
  unique (exercise_id, set_number)
);

create table if not exists public.set_metrics (
  id uuid primary key default gen_random_uuid(),
  set_id uuid not null references public.sets(id) on delete cascade,
  metric_type text not null check (metric_type in ('time', 'weight', 'reps', 'distance', 'comment', 'rpe', 'pulse')),
  value_number numeric,
  value_text text,
  unit text,
  created_at timestamptz not null default now(),
  check (value_number is not null or value_text is not null),
  unique (set_id, metric_type)
);

create table if not exists public.exercise_library (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  usage_count integer not null default 0 check (usage_count >= 0),
  last_used_at timestamptz,
  default_metric_types text[] not null default '{}',
  default_set_count integer not null default 1 check (default_set_count between 1 and 20),
  created_at timestamptz not null default now(),
  unique (user_id, name)
);

create index if not exists idx_training_sessions_user_date
  on public.training_sessions (user_id, date desc);

create index if not exists idx_training_sessions_created
  on public.training_sessions (user_id, created_at desc);

create index if not exists idx_training_sessions_tags
  on public.training_sessions using gin (tags);

create index if not exists idx_exercises_session_order
  on public.exercises (session_id, order_index);

create index if not exists idx_exercises_name_trgm_like
  on public.exercises (lower(name));

create index if not exists idx_sets_exercise_number
  on public.sets (exercise_id, set_number);

create index if not exists idx_set_metrics_set_type
  on public.set_metrics (set_id, metric_type);

create index if not exists idx_set_metrics_progress
  on public.set_metrics (metric_type, value_number)
  where value_number is not null;

create index if not exists idx_exercise_library_user_usage
  on public.exercise_library (user_id, usage_count desc, last_used_at desc);

create index if not exists idx_exercise_library_user_name
  on public.exercise_library (user_id, lower(name));

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_training_sessions_updated_at on public.training_sessions;
create trigger set_training_sessions_updated_at
before update on public.training_sessions
for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, username, avatar_url)
  values (new.id, new.raw_user_meta_data ->> 'username', new.raw_user_meta_data ->> 'avatar_url')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.training_sessions enable row level security;
alter table public.exercises enable row level security;
alter table public.sets enable row level security;
alter table public.set_metrics enable row level security;
alter table public.exercise_library enable row level security;

create policy "profiles_select_own"
on public.profiles for select
using (auth.uid() = id);

create policy "profiles_update_own"
on public.profiles for update
using (auth.uid() = id)
with check (auth.uid() = id);

create policy "training_sessions_select_own"
on public.training_sessions for select
using (auth.uid() = user_id);

create policy "training_sessions_insert_own"
on public.training_sessions for insert
with check (auth.uid() = user_id);

create policy "training_sessions_update_own"
on public.training_sessions for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "training_sessions_delete_own"
on public.training_sessions for delete
using (auth.uid() = user_id);

create policy "exercises_select_own"
on public.exercises for select
using (
  exists (
    select 1 from public.training_sessions ts
    where ts.id = exercises.session_id and ts.user_id = auth.uid()
  )
);

create policy "exercises_insert_own"
on public.exercises for insert
with check (
  exists (
    select 1 from public.training_sessions ts
    where ts.id = exercises.session_id and ts.user_id = auth.uid()
  )
);

create policy "exercises_update_own"
on public.exercises for update
using (
  exists (
    select 1 from public.training_sessions ts
    where ts.id = exercises.session_id and ts.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from public.training_sessions ts
    where ts.id = exercises.session_id and ts.user_id = auth.uid()
  )
);

create policy "exercises_delete_own"
on public.exercises for delete
using (
  exists (
    select 1 from public.training_sessions ts
    where ts.id = exercises.session_id and ts.user_id = auth.uid()
  )
);

create policy "sets_select_own"
on public.sets for select
using (
  exists (
    select 1
    from public.exercises e
    join public.training_sessions ts on ts.id = e.session_id
    where e.id = sets.exercise_id and ts.user_id = auth.uid()
  )
);

create policy "sets_insert_own"
on public.sets for insert
with check (
  exists (
    select 1
    from public.exercises e
    join public.training_sessions ts on ts.id = e.session_id
    where e.id = sets.exercise_id and ts.user_id = auth.uid()
  )
);

create policy "sets_update_own"
on public.sets for update
using (
  exists (
    select 1
    from public.exercises e
    join public.training_sessions ts on ts.id = e.session_id
    where e.id = sets.exercise_id and ts.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from public.exercises e
    join public.training_sessions ts on ts.id = e.session_id
    where e.id = sets.exercise_id and ts.user_id = auth.uid()
  )
);

create policy "sets_delete_own"
on public.sets for delete
using (
  exists (
    select 1
    from public.exercises e
    join public.training_sessions ts on ts.id = e.session_id
    where e.id = sets.exercise_id and ts.user_id = auth.uid()
  )
);

create policy "set_metrics_select_own"
on public.set_metrics for select
using (
  exists (
    select 1
    from public.sets s
    join public.exercises e on e.id = s.exercise_id
    join public.training_sessions ts on ts.id = e.session_id
    where s.id = set_metrics.set_id and ts.user_id = auth.uid()
  )
);

create policy "set_metrics_insert_own"
on public.set_metrics for insert
with check (
  exists (
    select 1
    from public.sets s
    join public.exercises e on e.id = s.exercise_id
    join public.training_sessions ts on ts.id = e.session_id
    where s.id = set_metrics.set_id and ts.user_id = auth.uid()
  )
);

create policy "set_metrics_update_own"
on public.set_metrics for update
using (
  exists (
    select 1
    from public.sets s
    join public.exercises e on e.id = s.exercise_id
    join public.training_sessions ts on ts.id = e.session_id
    where s.id = set_metrics.set_id and ts.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from public.sets s
    join public.exercises e on e.id = s.exercise_id
    join public.training_sessions ts on ts.id = e.session_id
    where s.id = set_metrics.set_id and ts.user_id = auth.uid()
  )
);

create policy "set_metrics_delete_own"
on public.set_metrics for delete
using (
  exists (
    select 1
    from public.sets s
    join public.exercises e on e.id = s.exercise_id
    join public.training_sessions ts on ts.id = e.session_id
    where s.id = set_metrics.set_id and ts.user_id = auth.uid()
  )
);

create policy "exercise_library_select_own"
on public.exercise_library for select
using (auth.uid() = user_id);

create policy "exercise_library_insert_own"
on public.exercise_library for insert
with check (auth.uid() = user_id);

create policy "exercise_library_update_own"
on public.exercise_library for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "exercise_library_delete_own"
on public.exercise_library for delete
using (auth.uid() = user_id);
