-- Run in Supabase SQL Editor if your project was created before login streak columns existed.

alter table public.profiles
  add column if not exists login_streak integer not null default 0;

alter table public.profiles
  add column if not exists last_login_date date;
