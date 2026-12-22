create table profiles(id uuid primary key references auth.users on delete cascade, role text not null default 'admin', created_at timestamptz default now());
create unique index one_admin on profiles(role) where role='admin';
-- first sign-up becomes admin; any later sign-up fails on the unique index
create function new_user() returns trigger language plpgsql security definer set search_path=public as $$
begin insert into profiles(id) values(new.id); return new; end $$;
create trigger on_signup after insert on auth.users for each row execute function new_user();
create function is_admin() returns boolean language sql stable security definer set search_path=public as
$$ select exists(select 1 from profiles where id=auth.uid() and role='admin') $$;
create table leads(id uuid primary key default gen_random_uuid(), full_name text not null check(full_name<>''), phone text not null unique check(phone<>''),
 email text, city text, country text, course text, intake text, source text, status text not null default 'New', created_at timestamptz not null default now());
create table students(like leads including all);
alter table profiles enable row level security;
alter table leads enable row level security;
alter table students enable row level security;
create policy own on profiles for select using(id=auth.uid());
create policy admin_leads on leads for all using(is_admin()) with check(is_admin());
create policy admin_students on students for all using(is_admin()) with check(is_admin());
