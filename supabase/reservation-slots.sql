-- Run once after schema.sql. This switches booking from capacity limits to manual slot blocking.
begin;
create table public.blocked_reservation_slots (
  reservation_date date not null,
  reservation_time time not null,
  primary key (reservation_date, reservation_time)
);
alter table public.blocked_reservation_slots enable row level security;
revoke all on public.blocked_reservation_slots from anon, authenticated;
grant select on public.blocked_reservation_slots to authenticated;
create policy blocked_slots_admin_read on public.blocked_reservation_slots for select to authenticated using (public.is_staff());

create function public.set_reservation_slot_blocked(p_date date, p_time time, p_blocked boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
 if not public.is_staff() then raise exception 'Admin access required'; end if;
 if p_date is null or p_time is null or p_blocked is null then raise exception 'Invalid slot'; end if;
 perform pg_advisory_xact_lock(hashtext(p_date::text));
 if p_blocked then
  insert into public.blocked_reservation_slots values (p_date,p_time) on conflict do nothing;
 else
  delete from public.blocked_reservation_slots where reservation_date=p_date and reservation_time=p_time;
 end if;
end $$;
revoke all on function public.set_reservation_slot_blocked(date,time,boolean) from public;
grant execute on function public.set_reservation_slot_blocked(date,time,boolean) to authenticated;

create or replace function public.available_slots(p_date date, p_party integer) returns table(slot time)
language plpgsql security definer set search_path = '' as $$
declare h public.opening_hours%rowtype; t timestamp;
begin
 select * into h from public.opening_hours where day_of_week = extract(dow from p_date);
 if p_date is null or p_party is null or h.closed is distinct from false or p_date < (now() at time zone 'Asia/Colombo')::date or p_date > (now() at time zone 'Asia/Colombo')::date + 90 or p_party not between 1 and 8 then return; end if;
 t := p_date + h.opens;
 while t + interval '1 hour' <= p_date + h.closes loop
  if t > (now() at time zone 'Asia/Colombo') and not exists (select 1 from public.blocked_reservation_slots b where b.reservation_date=p_date and b.reservation_time=t::time) then slot:=t::time; return next; end if;
  t:=t+interval '1 hour';
 end loop;
end $$;

create or replace function public.book_table(p_date date, p_time time, p_party integer, p_name text, p_phone text, p_notes text default '') returns bigint
language plpgsql security definer set search_path = '' as $$
declare result bigint;
begin
 if p_name is null or p_phone is null or length(trim(p_name)) not between 1 and 100 or length(trim(p_phone)) not between 5 and 30 or length(coalesce(p_notes,'')) > 500 then raise exception 'Please check your contact details.'; end if;
 if p_date is null or p_time is null then raise exception 'Please choose a date and time.'; end if;
 perform pg_advisory_xact_lock(hashtext(p_date::text));
 if not exists(select 1 from public.available_slots(p_date,p_party) where slot=p_time) then raise exception 'That time is no longer available. Please choose another.'; end if;
 insert into public.reservations(reservation_date,reservation_time,party_size,customer_name,phone,notes) values(p_date,p_time,p_party,trim(p_name),trim(p_phone),coalesce(p_notes,'')) returning id into result;
 return result;
end $$;
commit;
