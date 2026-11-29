-- Phase 10: database-enforced account status and policy provenance.
-- These controls are application mechanics, not library rules.

alter table public.users
  add column account_status text not null default 'active'
    check (account_status in ('active', 'suspended'));
create index users_role_status_created_idx
  on public.users (role, account_status, created_at desc);

alter table public.library_policies
  add column classification text not null default 'provisional'
    check (classification in ('provisional', 'official'));

create or replace function public.current_app_role()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select u.role from public.users as u
   where u.id = (select auth.uid()) and u.account_status = 'active'
$$;

create or replace function public.has_any_role(p_roles text[])
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.users as u
     where u.id = (select auth.uid())
       and u.account_status = 'active'
       and u.role = any (p_roles)
  )
$$;

create or replace function public.admin_set_user_role(p_user_id uuid, p_role text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_target_role text;
  v_active_admins bigint;
begin
  if (select auth.uid()) is null
     or not public.has_any_role(array['administrator']::text[]) then
    raise exception 'Administrator access is required.' using errcode = '42501';
  end if;
  if p_user_id = (select auth.uid()) then
    raise exception 'Administrators cannot change their own role.' using errcode = '22023';
  end if;
  if p_role is null or p_role not in ('student', 'librarian', 'administrator') then
    raise exception 'Invalid application role.' using errcode = '22023';
  end if;

  -- Lock active administrator rows in a stable order to serialize demotions.
  perform u.id from public.users as u
   where u.role = 'administrator' and u.account_status = 'active'
   order by u.id for update;
  select role into v_target_role from public.users where id = p_user_id for update;
  if not found then
    raise exception 'User profile was not found.' using errcode = 'P0002';
  end if;
  if v_target_role = 'administrator' and p_role <> 'administrator' then
    select count(*) into v_active_admins from public.users
     where role = 'administrator' and account_status = 'active';
    if v_active_admins <= 1 then
      raise exception 'The last active administrator cannot be removed.' using errcode = '23514';
    end if;
  end if;

  update public.users set role = p_role where id = p_user_id;
end;
$$;

create or replace function public.admin_set_user_status(p_user_id uuid, p_status text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_target_role text;
  v_active_admins bigint;
begin
  if (select auth.uid()) is null
     or not public.has_any_role(array['administrator']::text[]) then
    raise exception 'Administrator access is required.' using errcode = '42501';
  end if;
  if p_user_id = (select auth.uid()) then
    raise exception 'Administrators cannot suspend their own account.' using errcode = '22023';
  end if;
  if p_status is null or p_status not in ('active', 'suspended') then
    raise exception 'Invalid account status.' using errcode = '22023';
  end if;

  perform u.id from public.users as u
   where u.role = 'administrator' and u.account_status = 'active'
   order by u.id for update;
  select role into v_target_role from public.users where id = p_user_id for update;
  if not found then
    raise exception 'User profile was not found.' using errcode = 'P0002';
  end if;
  if v_target_role = 'administrator' and p_status = 'suspended' then
    select count(*) into v_active_admins from public.users
     where role = 'administrator' and account_status = 'active';
    if v_active_admins <= 1 then
      raise exception 'The last active administrator cannot be suspended.' using errcode = '23514';
    end if;
  end if;

  update public.users set account_status = p_status where id = p_user_id;
end;
$$;

create or replace function public.set_library_policy_owner_and_approval()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    new.created_by := (select auth.uid());
    new.status := 'draft';
    new.classification := 'provisional';
    new.approved_by := null;
    new.approved_at := null;
  elsif new.classification is distinct from old.classification
     and not public.has_any_role(array['administrator']::text[]) then
    raise exception 'Administrator access is required to change policy classification.' using errcode = '42501';
  end if;

  if tg_op = 'UPDATE' and old.status = 'approved' and (
       new.title is distinct from old.title
       or new.content is distinct from old.content
       or new.version is distinct from old.version
     ) then
    raise exception 'Approved policy versions are preserved. Create a new draft version.' using errcode = '23514';
  end if;

  if tg_op = 'UPDATE' and (
       new.title is distinct from old.title
       or new.content is distinct from old.content
       or new.version is distinct from old.version
     ) then
    new.classification := 'provisional';
    if old.status = 'approved' then
      new.status := 'draft';
      new.approved_by := null;
      new.approved_at := null;
    end if;
  end if;
  return new;
end;
$$;

create or replace function public.set_library_policy_classification(
  p_policy_id uuid,
  p_classification text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is null
     or not public.has_any_role(array['administrator']::text[]) then
    raise exception 'Administrator access is required.' using errcode = '42501';
  end if;
  if p_classification is null or p_classification not in ('provisional', 'official') then
    raise exception 'Invalid policy classification.' using errcode = '22023';
  end if;
  update public.library_policies
     set classification = p_classification
   where id = p_policy_id
     and (p_classification <> 'official' or status = 'approved');
  if not found then
    raise exception 'Official classification requires an approved policy.' using errcode = '23514';
  end if;
end;
$$;

create or replace function public.create_student_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_display_name text;
begin
  v_display_name := nullif(pg_catalog.btrim(new.raw_user_meta_data ->> 'display_name'), '');
  if v_display_name is not null and pg_catalog.char_length(v_display_name) > 120 then
    v_display_name := null;
  end if;
  insert into public.users (id, display_name)
  values (new.id, v_display_name)
  on conflict (id) do nothing;
  return new;
end;
$$;

-- Suspended sessions may read only their own profile row. All protected data
-- policies below additionally require an active profile/role.
drop policy if exists books_read_active_or_staff on public.books;
create policy books_read_active_or_staff on public.books
  for select to authenticated
  using (
    public.current_app_role() is not null
    and (is_active or public.has_any_role(array['librarian', 'administrator']::text[]))
  );

drop policy if exists book_copies_read_active_or_staff on public.book_copies;
create policy book_copies_read_active_or_staff on public.book_copies
  for select to authenticated
  using (
    public.current_app_role() is not null
    and (
      public.has_any_role(array['librarian', 'administrator']::text[])
      or exists (
        select 1 from public.books as b
         where b.id = book_copies.book_id and b.is_active
      )
    )
  );

drop policy if exists reservations_read_own_or_staff on public.reservations;
create policy reservations_read_own_or_staff on public.reservations
  for select to authenticated
  using (
    (public.current_app_role() = 'student' and student_id = (select auth.uid()))
    or public.has_any_role(array['librarian', 'administrator']::text[])
  );

drop policy if exists borrowings_read_own_or_staff on public.borrowings;
create policy borrowings_read_own_or_staff on public.borrowings
  for select to authenticated
  using (
    (public.current_app_role() = 'student' and student_id = (select auth.uid()))
    or public.has_any_role(array['librarian', 'administrator']::text[])
  );

drop policy if exists library_policies_read_approved_or_staff on public.library_policies;
create policy library_policies_read_approved_or_staff on public.library_policies
  for select to authenticated
  using (
    public.current_app_role() is not null
    and (
      status = 'approved'
      or public.has_any_role(array['librarian', 'administrator']::text[])
    )
  );

revoke all on function public.create_student_profile() from public, anon, authenticated;
revoke all on function public.admin_set_user_role(uuid, text) from public, anon;
revoke all on function public.admin_set_user_status(uuid, text) from public, anon;
revoke all on function public.set_library_policy_classification(uuid, text) from public, anon;
grant execute on function public.admin_set_user_role(uuid, text) to authenticated;
grant execute on function public.admin_set_user_status(uuid, text) to authenticated;
grant execute on function public.set_library_policy_classification(uuid, text) to authenticated;

comment on column public.users.account_status is
  'Prototype access control. Suspended profiles are denied protected RLS operations; this is not a library policy.';
comment on column public.library_policies.classification is
  'Provisional demo content by default. Future chatbot reads must require both official classification and approved status.';
