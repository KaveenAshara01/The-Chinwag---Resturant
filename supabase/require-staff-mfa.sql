-- Require a verified second factor for every privileged database and storage action.
-- Staff enrol in an authenticator app on their first dashboard sign-in.
create or replace function public.is_staff() returns boolean language sql stable security definer set search_path = '' as $$
 select coalesce((auth.jwt()->>'aal') = 'aal2', false)
 and exists (select 1 from public.staff_users where user_id = auth.uid())
$$;
