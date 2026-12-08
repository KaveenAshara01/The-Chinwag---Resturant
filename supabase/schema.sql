-- Initial database foundation. Run once in a new Supabase project's SQL editor.
-- Disable public signups: every authenticated user has admin access.
create table public.menu_items (id bigint generated always as identity primary key, name text not null, description text not null default '', category text not null default 'Dumplings', price numeric(10,2) check (price >= 0), available boolean not null default true, sort_order integer not null default 0);
create table public.opening_hours (day_of_week integer primary key check(day_of_week between 0 and 6), opens time, closes time, closed boolean not null default true, check(closed or (opens is not null and closes is not null and opens < closes)));
create table public.reservation_settings (id boolean primary key default true check(id), capacity integer not null default 20 check(capacity > 0), duration_minutes integer not null default 90 check(duration_minutes between 30 and 360), slot_minutes integer not null default 30 check(slot_minutes between 15 and 120), max_party integer not null default 8 check(max_party between 1 and 30));
create table public.reservations (id bigint generated always as identity primary key, reservation_date date not null, reservation_time time not null, party_size integer not null check(party_size between 1 and 30), customer_name text not null check(length(customer_name) between 1 and 100), phone text not null check(length(phone) between 5 and 30), notes text not null default '' check(length(notes) <= 500), status text not null default 'confirmed' check(status in ('confirmed','cancelled')), created_at timestamptz not null default now());
insert into public.reservation_settings default values;
insert into public.opening_hours(day_of_week) select generate_series(0,6);
insert into public.menu_items(name,description,category,sort_order) values ('Butter Chicken Dumplings','Comforting, creamy and full of flavour.','Signature dumplings',1),('Curried Prawn Dumplings','Prawn dumplings in a fragrant, creamy curry.','Signature dumplings',2),('Turkish Mutton Dumplings','Rich, savoury and inspired by flavours further afield.','Signature dumplings',3);
alter table public.menu_items enable row level security;
alter table public.opening_hours enable row level security;
alter table public.reservation_settings enable row level security;
alter table public.reservations enable row level security;
revoke all on public.menu_items, public.opening_hours, public.reservation_settings, public.reservations from anon, authenticated;
create function public.is_staff() returns boolean language sql stable security definer set search_path = '' as $$ select auth.uid() is not null $$;
revoke all on function public.is_staff() from public;
grant execute on function public.is_staff() to anon, authenticated;
grant select on public.menu_items, public.opening_hours to anon, authenticated;
grant insert, update, delete on public.menu_items, public.opening_hours to authenticated;
grant select, insert, update, delete on public.reservation_settings, public.reservations to authenticated;
grant usage, select on all sequences in schema public to authenticated;
create policy menu_public on public.menu_items for select to anon, authenticated using (available or public.is_staff());
create policy menu_staff on public.menu_items for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy hours_public on public.opening_hours for select to anon, authenticated using (true);
create policy hours_staff on public.opening_hours for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy settings_staff on public.reservation_settings for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy reservations_staff on public.reservations for all to authenticated using (public.is_staff()) with check (public.is_staff());
-- Read-only availability reveals no guest details. Times and dates use Colombo local time.
create function public.available_slots(p_date date, p_party integer) returns table(slot time) language plpgsql security definer set search_path = '' as $$
declare h public.opening_hours%rowtype; s public.reservation_settings%rowtype; t timestamp; used integer;
begin
 select * into h from public.opening_hours where day_of_week = extract(dow from p_date); select * into s from public.reservation_settings where id;
 if h.closed or p_date < (now() at time zone 'Asia/Colombo')::date or p_date > (now() at time zone 'Asia/Colombo')::date + 90 or p_party < 1 or p_party > s.max_party then return; end if;
 t := p_date + h.opens;
 while t + make_interval(mins => s.duration_minutes) <= p_date + h.closes loop
  select coalesce(sum(r.party_size),0) into used from public.reservations r where r.status = 'confirmed' and r.reservation_date = p_date and (r.reservation_date + r.reservation_time) < t + make_interval(mins => s.duration_minutes) and (r.reservation_date + r.reservation_time) + make_interval(mins => s.duration_minutes) > t;
  if t > (now() at time zone 'Asia/Colombo') and used + p_party <= s.capacity then slot := t::time; return next; end if;
  t := t + make_interval(mins => s.slot_minutes);
 end loop;
end $$;
create function public.book_table(p_date date, p_time time, p_party integer, p_name text, p_phone text, p_notes text default '') returns bigint language plpgsql security definer set search_path = '' as $$
declare result bigint;
begin
 if length(trim(p_name)) not between 1 and 100 or length(trim(p_phone)) not between 5 and 30 or length(coalesce(p_notes,'')) > 500 then raise exception 'Please check your contact details.'; end if;
 -- Serialize all reservations for this date so concurrent requests cannot overbook.
 perform pg_advisory_xact_lock(hashtext(p_date::text));
 if not exists(select 1 from public.available_slots(p_date,p_party) where slot = p_time) then raise exception 'That time is no longer available. Please choose another.'; end if;
 insert into public.reservations(reservation_date,reservation_time,party_size,customer_name,phone,notes) values(p_date,p_time,p_party,trim(p_name),trim(p_phone),coalesce(p_notes,'')) returning id into result;
 return result;
end $$;
revoke all on function public.available_slots(date,integer), public.book_table(date,time,integer,text,text,text) from public;
grant execute on function public.available_slots(date,integer), public.book_table(date,time,integer,text,text,text) to anon, authenticated;

