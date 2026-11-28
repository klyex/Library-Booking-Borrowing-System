-- Initial library schema and access controls.
-- Physical-copy reservations and the transitions below are prototype assumptions,
-- not confirmed library policy. Durations, limits, expiry and penalties stay configurable.

create table public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'student'
    check (role in ('student', 'librarian', 'administrator')),
  display_name text
    check (display_name is null or char_length(btrim(display_name)) between 1 and 120),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.books (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(btrim(title)) > 0),
  author text not null check (char_length(btrim(author)) > 0),
  category text check (category is null or char_length(btrim(category)) > 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.book_copies (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references public.books (id) on delete restrict,
  copy_code text not null unique check (char_length(btrim(copy_code)) > 0),
  status text not null default 'available'
    check (status in ('available', 'reserved', 'on_loan', 'unavailable')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.reservations (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.users (id) on delete restrict,
  copy_id uuid not null references public.book_copies (id) on delete restrict,
  status text not null default 'requested'
    check (status in ('requested', 'approved', 'declined', 'cancelled', 'fulfilled', 'expired')),
  requested_at timestamptz not null default now(),
  reviewed_by uuid references public.users (id) on delete restrict,
  reviewed_at timestamptz,
  cancelled_at timestamptz,
  check ((reviewed_by is null) = (reviewed_at is null)),
  check (cancelled_at is null or status = 'cancelled')
);

create table public.borrowings (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.users (id) on delete restrict,
  copy_id uuid not null references public.book_copies (id) on delete restrict,
  reservation_id uuid unique references public.reservations (id) on delete restrict,
  borrowed_by uuid not null references public.users (id) on delete restrict,
  borrowed_at timestamptz not null default now(),
  due_at timestamptz not null,
  returned_by uuid references public.users (id) on delete restrict,
  returned_at timestamptz,
  check (due_at > borrowed_at),
  check (returned_at is null or returned_at >= borrowed_at),
  check ((returned_by is null) = (returned_at is null))
);

create table public.library_policies (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(btrim(title)) > 0),
  content text not null check (char_length(btrim(content)) > 0),
  version integer not null default 1 check (version > 0),
  status text not null default 'draft'
    check (status in ('draft', 'approved', 'retired')),
  created_by uuid not null references public.users (id) on delete restrict,
  approved_by uuid references public.users (id) on delete restrict,
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (title, version),
  check ((approved_by is null) = (approved_at is null)),
  check (status <> 'approved' or (approved_by is not null and approved_at is not null))
);

create index books_title_search_idx on public.books (lower(title));
create index books_author_search_idx on public.books (lower(author));
create index books_category_search_idx on public.books (lower(category)) where category is not null;
create index book_copies_book_status_idx on public.book_copies (book_id, status);
create index reservations_student_history_idx on public.reservations (student_id, requested_at desc);
create index reservations_status_queue_idx on public.reservations (status, requested_at);
create unique index reservations_one_active_per_copy_idx
  on public.reservations (copy_id)
  where status in ('requested', 'approved');
create unique index reservations_no_duplicate_student_request_idx
  on public.reservations (student_id, copy_id)
  where status in ('requested', 'approved');
create unique index borrowings_one_active_loan_per_copy_idx
  on public.borrowings (copy_id)
  where returned_at is null;
create index borrowings_student_history_idx on public.borrowings (student_id, borrowed_at desc);
create index borrowings_open_due_date_idx on public.borrowings (due_at) where returned_at is null;
create index library_policies_status_title_idx on public.library_policies (status, title);

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := pg_catalog.now();
  return new;
end;
$$;

create trigger users_touch_updated_at
before update on public.users
for each row execute function public.touch_updated_at();
create trigger books_touch_updated_at
before update on public.books
for each row execute function public.touch_updated_at();
create trigger book_copies_touch_updated_at
before update on public.book_copies
for each row execute function public.touch_updated_at();
create trigger library_policies_touch_updated_at
before update on public.library_policies
for each row execute function public.touch_updated_at();

create or replace function public.create_student_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.users (id) values (new.id) on conflict (id) do nothing;
  return new;
end;
$$;

revoke all on function public.create_student_profile() from public, anon, authenticated;
create trigger on_auth_user_created_create_profile
after insert on auth.users
for each row execute function public.create_student_profile();

create or replace function public.current_app_role()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select u.role from public.users as u where u.id = (select auth.uid())
$$;

create or replace function public.has_any_role(p_roles text[])
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.users as u
    where u.id = (select auth.uid())
      and u.role = any (p_roles)
  )
$$;

create or replace function public.admin_set_user_role(p_user_id uuid, p_role text)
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
  if p_user_id = (select auth.uid()) then
    raise exception 'Administrators cannot change their own role.' using errcode = '22023';
  end if;
  if p_role not in ('student', 'librarian', 'administrator') then
    raise exception 'Invalid application role.' using errcode = '22023';
  end if;

  update public.users set role = p_role where id = p_user_id;
  if not found then
    raise exception 'User profile was not found.' using errcode = 'P0002';
  end if;
end;
$$;

create or replace function public.request_book_reservation(p_copy_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_copy_status text;
  v_book_active boolean;
  v_reservation_id uuid;
begin
  if (select auth.uid()) is null
     or not public.has_any_role(array['student']::text[]) then
    raise exception 'Student access is required.' using errcode = '42501';
  end if;

  select c.status, b.is_active
    into v_copy_status, v_book_active
    from public.book_copies as c
    join public.books as b on b.id = c.book_id
   where c.id = p_copy_id
   for update of c;

  if not found or not v_book_active or v_copy_status <> 'available' then
    raise exception 'This copy is not available for a reservation.' using errcode = '23514';
  end if;

  insert into public.reservations (student_id, copy_id)
  values ((select auth.uid()), p_copy_id)
  returning id into v_reservation_id;

  update public.book_copies set status = 'reserved' where id = p_copy_id;
  return v_reservation_id;
end;
$$;

create or replace function public.review_book_reservation(p_reservation_id uuid, p_decision text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_copy_id uuid;
  v_reservation public.reservations%rowtype;
begin
  if (select auth.uid()) is null
     or not public.has_any_role(array['librarian', 'administrator']::text[]) then
    raise exception 'Librarian or administrator access is required.' using errcode = '42501';
  end if;
  if p_decision not in ('approved', 'declined') then
    raise exception 'Decision must be approved or declined.' using errcode = '22023';
  end if;

  select r.copy_id into v_copy_id
    from public.reservations as r where r.id = p_reservation_id;
  if not found then
    raise exception 'Reservation was not found.' using errcode = 'P0002';
  end if;
  perform 1 from public.book_copies where id = v_copy_id for update;
  select r.* into v_reservation
    from public.reservations as r where r.id = p_reservation_id for update;
  if v_reservation.status <> 'requested' then
    raise exception 'Only requested reservations can be reviewed.' using errcode = '23514';
  end if;

  update public.reservations
     set status = p_decision, reviewed_by = (select auth.uid()), reviewed_at = pg_catalog.now()
   where id = p_reservation_id;

  if p_decision = 'declined' then
    update public.book_copies set status = 'available' where id = v_copy_id;
  end if;
end;
$$;

create or replace function public.cancel_book_reservation(p_reservation_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_copy_id uuid;
  v_reservation public.reservations%rowtype;
begin
  if (select auth.uid()) is null
     or not public.has_any_role(array['student']::text[]) then
    raise exception 'Student access is required.' using errcode = '42501';
  end if;

  select r.copy_id into v_copy_id
    from public.reservations as r where r.id = p_reservation_id;
  if not found then
    raise exception 'Reservation was not found.' using errcode = 'P0002';
  end if;
  perform 1 from public.book_copies where id = v_copy_id for update;
  select r.* into v_reservation
    from public.reservations as r where r.id = p_reservation_id for update;
  if v_reservation.student_id <> (select auth.uid()) then
    raise exception 'A student can cancel only their own reservation.' using errcode = '42501';
  end if;
  if v_reservation.status not in ('requested', 'approved') then
    raise exception 'This reservation cannot be cancelled.' using errcode = '23514';
  end if;

  update public.reservations
     set status = 'cancelled', cancelled_at = pg_catalog.now()
   where id = p_reservation_id;
  update public.book_copies set status = 'available' where id = v_copy_id;
end;
$$;

create or replace function public.create_book_loan(
  p_student_id uuid,
  p_copy_id uuid,
  p_due_at timestamptz,
  p_reservation_id uuid default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_copy_status text;
  v_book_active boolean;
  v_reservation public.reservations%rowtype;
  v_borrowing_id uuid;
begin
  if (select auth.uid()) is null
     or not public.has_any_role(array['librarian', 'administrator']::text[]) then
    raise exception 'Librarian or administrator access is required.' using errcode = '42501';
  end if;
  if p_due_at <= pg_catalog.now() then
    raise exception 'Due date must be after the loan time.' using errcode = '23514';
  end if;

  select c.status, b.is_active
    into v_copy_status, v_book_active
    from public.book_copies as c
    join public.books as b on b.id = c.book_id
   where c.id = p_copy_id
   for update of c;
  if not found or not v_book_active then
    raise exception 'An active book copy was not found.' using errcode = 'P0002';
  end if;

  if p_reservation_id is null then
    if v_copy_status <> 'available' then
      raise exception 'This copy is not available for a loan.' using errcode = '23514';
    end if;
  else
    select r.* into v_reservation
      from public.reservations as r where r.id = p_reservation_id for update;
    if not found
       or v_reservation.copy_id <> p_copy_id
       or v_reservation.student_id <> p_student_id
       or v_reservation.status <> 'approved'
       or v_copy_status <> 'reserved' then
      raise exception 'An approved reservation for this student and copy is required.' using errcode = '23514';
    end if;
  end if;

  insert into public.borrowings (student_id, copy_id, reservation_id, borrowed_by, due_at)
  values (p_student_id, p_copy_id, p_reservation_id, (select auth.uid()), p_due_at)
  returning id into v_borrowing_id;

  update public.book_copies set status = 'on_loan' where id = p_copy_id;
  if p_reservation_id is not null then
    update public.reservations set status = 'fulfilled' where id = p_reservation_id;
  end if;
  return v_borrowing_id;
end;
$$;

create or replace function public.return_book_loan(p_borrowing_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_copy_id uuid;
  v_returned_at timestamptz;
begin
  if (select auth.uid()) is null
     or not public.has_any_role(array['librarian', 'administrator']::text[]) then
    raise exception 'Librarian or administrator access is required.' using errcode = '42501';
  end if;

  select b.copy_id into v_copy_id
    from public.borrowings as b where b.id = p_borrowing_id;
  if not found then
    raise exception 'Borrowing record was not found.' using errcode = 'P0002';
  end if;
  perform 1 from public.book_copies where id = v_copy_id for update;
  select b.returned_at into v_returned_at
    from public.borrowings as b where b.id = p_borrowing_id for update;
  if v_returned_at is not null then
    raise exception 'This borrowing has already been returned.' using errcode = '23514';
  end if;

  update public.borrowings
     set returned_by = (select auth.uid()), returned_at = pg_catalog.now()
   where id = p_borrowing_id;
  update public.book_copies set status = 'available' where id = v_copy_id;
end;
$$;

create or replace function public.set_book_copy_unavailable(p_copy_id uuid, p_unavailable boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_status text;
begin
  if (select auth.uid()) is null
     or not public.has_any_role(array['librarian', 'administrator']::text[]) then
    raise exception 'Librarian or administrator access is required.' using errcode = '42501';
  end if;
  if p_unavailable is null then
    raise exception 'Unavailable flag is required.' using errcode = '22023';
  end if;

  select status into v_status
    from public.book_copies where id = p_copy_id for update;
  if not found then
    raise exception 'Book copy was not found.' using errcode = 'P0002';
  end if;
  if p_unavailable and v_status <> 'available' then
    raise exception 'Only an available copy can be marked unavailable.' using errcode = '23514';
  elsif not p_unavailable and v_status <> 'unavailable' then
    raise exception 'Only an unavailable copy can be restored.' using errcode = '23514';
  end if;

  update public.book_copies
     set status = case when p_unavailable then 'unavailable' else 'available' end
   where id = p_copy_id;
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
    new.approved_by := null;
    new.approved_at := null;
  elsif new.title is distinct from old.title
     or new.content is distinct from old.content
     or new.version is distinct from old.version then
    if old.status = 'approved' then
      new.status := 'draft';
      new.approved_by := null;
      new.approved_at := null;
    end if;
  end if;
  return new;
end;
$$;

create trigger library_policy_owner_and_approval
before insert or update on public.library_policies
for each row execute function public.set_library_policy_owner_and_approval();

create or replace function public.publish_library_policy(p_policy_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is null
     or not public.has_any_role(array['librarian', 'administrator']::text[]) then
    raise exception 'Librarian or administrator access is required.' using errcode = '42501';
  end if;

  update public.library_policies
     set status = 'approved', approved_by = (select auth.uid()), approved_at = pg_catalog.now()
   where id = p_policy_id and status = 'draft';
  if not found then
    raise exception 'Only a draft policy can be approved.' using errcode = '23514';
  end if;
end;
$$;

create or replace function public.retire_library_policy(p_policy_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is null
     or not public.has_any_role(array['librarian', 'administrator']::text[]) then
    raise exception 'Librarian or administrator access is required.' using errcode = '42501';
  end if;

  update public.library_policies set status = 'retired'
   where id = p_policy_id and status = 'approved';
  if not found then
    raise exception 'Only an approved policy can be retired.' using errcode = '23514';
  end if;
end;
$$;

alter table public.users enable row level security;
alter table public.books enable row level security;
alter table public.book_copies enable row level security;
alter table public.reservations enable row level security;
alter table public.borrowings enable row level security;
alter table public.library_policies enable row level security;

create policy users_read_own_or_staff on public.users
  for select to authenticated
  using (id = (select auth.uid()) or public.has_any_role(array['librarian', 'administrator']::text[]));
create policy users_update_own_profile on public.users
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()) and role = (select public.current_app_role()));

create policy books_read_active_or_staff on public.books
  for select to authenticated
  using (is_active or public.has_any_role(array['librarian', 'administrator']::text[]));
create policy books_staff_insert on public.books
  for insert to authenticated with check (public.has_any_role(array['librarian', 'administrator']::text[]));
create policy books_staff_update on public.books
  for update to authenticated
  using (public.has_any_role(array['librarian', 'administrator']::text[]))
  with check (public.has_any_role(array['librarian', 'administrator']::text[]));
create policy books_staff_delete on public.books
  for delete to authenticated using (public.has_any_role(array['librarian', 'administrator']::text[]));

create policy book_copies_read_active_or_staff on public.book_copies
  for select to authenticated
  using (
    public.has_any_role(array['librarian', 'administrator']::text[])
    or exists (
      select 1 from public.books as b
      where b.id = book_copies.book_id and b.is_active
    )
  );
create policy book_copies_staff_insert on public.book_copies
  for insert to authenticated
  with check (
    public.has_any_role(array['librarian', 'administrator']::text[])
    and exists (select 1 from public.books as b where b.id = book_id and b.is_active)
  );
create policy book_copies_staff_delete on public.book_copies
  for delete to authenticated using (public.has_any_role(array['librarian', 'administrator']::text[]));

create policy reservations_read_own_or_staff on public.reservations
  for select to authenticated
  using (
    student_id = (select auth.uid())
    or public.has_any_role(array['librarian', 'administrator']::text[])
  );

create policy borrowings_read_own_or_staff on public.borrowings
  for select to authenticated
  using (
    student_id = (select auth.uid())
    or public.has_any_role(array['librarian', 'administrator']::text[])
  );

create policy library_policies_read_approved_or_staff on public.library_policies
  for select to authenticated
  using (status = 'approved' or public.has_any_role(array['librarian', 'administrator']::text[]));
create policy library_policies_staff_insert on public.library_policies
  for insert to authenticated
  with check (public.has_any_role(array['librarian', 'administrator']::text[]) and created_by = (select auth.uid()));
create policy library_policies_staff_update on public.library_policies
  for update to authenticated
  using (public.has_any_role(array['librarian', 'administrator']::text[]))
  with check (public.has_any_role(array['librarian', 'administrator']::text[]));

-- Explicit grants are required because automatic Data API grants are disabled.
revoke all on table public.users, public.books, public.book_copies,
  public.reservations, public.borrowings, public.library_policies
  from public, anon, authenticated;
grant usage on schema public to authenticated;
revoke create on schema public from public, anon, authenticated;
grant select on table public.users, public.books, public.book_copies,
  public.reservations, public.borrowings, public.library_policies to authenticated;
grant update (display_name) on table public.users to authenticated;
grant insert, update, delete on table public.books to authenticated;
grant insert (book_id, copy_code), delete on table public.book_copies to authenticated;
grant insert (title, content, version), update (title, content, version)
  on table public.library_policies to authenticated;

revoke all on function public.touch_updated_at() from public, anon, authenticated;
revoke all on function public.set_library_policy_owner_and_approval() from public, anon, authenticated;
revoke all on function public.current_app_role() from public, anon;
revoke all on function public.has_any_role(text[]) from public, anon;
revoke all on function public.admin_set_user_role(uuid, text) from public, anon;
revoke all on function public.request_book_reservation(uuid) from public, anon;
revoke all on function public.review_book_reservation(uuid, text) from public, anon;
revoke all on function public.cancel_book_reservation(uuid) from public, anon;
revoke all on function public.create_book_loan(uuid, uuid, timestamptz, uuid) from public, anon;
revoke all on function public.return_book_loan(uuid) from public, anon;
revoke all on function public.set_book_copy_unavailable(uuid, boolean) from public, anon;
revoke all on function public.publish_library_policy(uuid) from public, anon;
revoke all on function public.retire_library_policy(uuid) from public, anon;

grant execute on function public.current_app_role() to authenticated;
grant execute on function public.has_any_role(text[]) to authenticated;
grant execute on function public.admin_set_user_role(uuid, text) to authenticated;
grant execute on function public.request_book_reservation(uuid) to authenticated;
grant execute on function public.review_book_reservation(uuid, text) to authenticated;
grant execute on function public.cancel_book_reservation(uuid) to authenticated;
grant execute on function public.create_book_loan(uuid, uuid, timestamptz, uuid) to authenticated;
grant execute on function public.return_book_loan(uuid) to authenticated;
grant execute on function public.set_book_copy_unavailable(uuid, boolean) to authenticated;
grant execute on function public.publish_library_policy(uuid) to authenticated;
grant execute on function public.retire_library_policy(uuid) to authenticated;

grant usage on schema auth to authenticated;
grant execute on function auth.uid() to authenticated;

comment on table public.users is 'Minimal application profile linked to Supabase Auth. Staff roles are assigned through the protected administrator function.';
comment on table public.library_policies is 'Draft and librarian-approved information. Seeded or test content must be clearly synthetic.';
comment on table public.reservations is 'Prototype assumption: a reservation targets one physical copy and holds it while requested or approved.';
comment on table public.borrowings is 'Borrowing and return history is retained; clients cannot directly update or delete transaction records.';
