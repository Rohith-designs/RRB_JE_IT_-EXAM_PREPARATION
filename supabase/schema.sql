-- Exam planner — run in Supabase SQL Editor (new project).
-- After this, add your URL + anon key to .env (see .env.example).

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text,
  exam_target text,
  target_date date,
  login_streak integer not null default 0,
  last_login_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.subjects (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  total_topics integer,
  created_at timestamptz not null default now()
);

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  description text,
  completed boolean default false,
  priority text,
  due_date timestamptz,
  subject_id uuid references public.subjects (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  content text,
  tags text[],
  word_count integer,
  subject_id uuid references public.subjects (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.study_resources (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  type text not null,
  external_url text,
  file_path text,
  duration_minutes integer,
  size_mb numeric,
  tags text[],
  subject_id uuid references public.subjects (id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.study_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  description text,
  scheduled_date date not null,
  start_time timestamptz,
  duration_hours numeric,
  session_type text,
  completed boolean default false,
  subject_id uuid references public.subjects (id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.syllabus_topics (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  subject_id uuid not null references public.subjects (id) on delete cascade,
  topic_name text not null,
  notes text,
  priority text,
  completed boolean default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_progress (
  user_id uuid primary key references auth.users (id) on delete cascade,
  total_study_time integer not null default 0,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Profile row on signup
-- ---------------------------------------------------------------------------

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', '')
  );
  insert into public.user_progress (user_id, total_study_time)
  values (new.id, 0)
  on conflict (user_id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- updated_at
-- ---------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();
create trigger tasks_updated_at before update on public.tasks
  for each row execute function public.set_updated_at();
create trigger notes_updated_at before update on public.notes
  for each row execute function public.set_updated_at();
create trigger syllabus_topics_updated_at before update on public.syllabus_topics
  for each row execute function public.set_updated_at();
create trigger user_progress_updated_at before update on public.user_progress
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.subjects enable row level security;
alter table public.tasks enable row level security;
alter table public.notes enable row level security;
alter table public.study_resources enable row level security;
alter table public.study_sessions enable row level security;
alter table public.syllabus_topics enable row level security;
alter table public.user_progress enable row level security;

-- Profiles: own row only
create policy "profiles_select_own" on public.profiles for select using (auth.uid() = id);
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id);

-- Subjects: readable/writable by any signed-in user (no user_id column in app schema)
create policy "subjects_all_authenticated" on public.subjects for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

-- User-owned tables
create policy "tasks_own" on public.tasks for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "notes_own" on public.notes for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "study_resources_own" on public.study_resources for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "study_sessions_own" on public.study_sessions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "syllabus_topics_own" on public.syllabus_topics for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "user_progress_own" on public.user_progress for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
