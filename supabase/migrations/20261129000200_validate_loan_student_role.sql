-- Keep the existing atomic loan operation and also require a student profile.
-- Due dates remain supplied by staff; this does not set a library duration rule.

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
  v_student_role text;
  v_reservation public.reservations%rowtype;
  v_borrowing_id uuid;
begin
  if (select auth.uid()) is null
     or not public.has_any_role(array['librarian', 'administrator']::text[]) then
    raise exception 'Librarian or administrator access is required.' using errcode = '42501';
  end if;
  if p_due_at is null or p_due_at <= pg_catalog.now() then
    raise exception 'Due date must be after the loan time.' using errcode = '23514';
  end if;

  select role into v_student_role
    from public.users
   where id = p_student_id
   for share;
  if not found or v_student_role <> 'student' then
    raise exception 'A student account is required for this loan.' using errcode = '23514';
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

revoke all on function public.create_book_loan(uuid, uuid, timestamptz, uuid) from public, anon;
grant execute on function public.create_book_loan(uuid, uuid, timestamptz, uuid) to authenticated;
