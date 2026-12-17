-- "הפסקה": users with roles, login sessions, notifications, private lessons and an audit log.
-- Demo login: no passwords yet (see README). Roles are checked on the server for every area.

create table if not exists users (
  id bigint generated always as identity primary key,
  role text not null check (role in ('student', 'teacher', 'admin')),
  name text not null check (char_length(name) between 1 and 80),
  cls text,                                    -- students: e.g. 'יא1'
  grade text,                                  -- students: e.g. 'יא'
  level text not null default 'mid' check (level in ('weak', 'mid', 'strong')),
  sel jsonb not null default '{}',             -- students: chosen electives and groups
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now()
);
-- One account per student name in a class, one per teacher name.
create unique index if not exists users_student_uq on users (cls, lower(name)) where role = 'student';
create unique index if not exists users_staff_uq on users (role, lower(name)) where role <> 'student';

create table if not exists sessions (
  token text primary key,                      -- random, stored in an httpOnly cookie
  user_id bigint not null references users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists notifications (
  id bigint generated always as identity primary key,
  user_id bigint not null references users (id) on delete cascade,
  kind text not null,                          -- message | lesson | moedb | system ...
  title text not null,
  body text not null default '',
  link text,                                   -- page to open, e.g. '/student/lessons'
  important boolean not null default false,
  read_at timestamptz,
  saved boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists notifications_user_idx on notifications (user_id, created_at desc);

create table if not exists lesson_requests (
  id bigint generated always as identity primary key,
  student_id bigint not null references users (id) on delete cascade,
  teacher text not null,                       -- teacher name as in the timetable
  subject text not null,
  topic text not null default '',
  minutes int not null default 45 check (minutes in (30, 45, 90)),
  lesson_date date not null,
  hour int not null check (hour between 0 and 10),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'proposed')),
  teacher_note text not null default '',
  created_at timestamptz not null default now()
);
-- No double booking: a teacher slot can hold one active request.
create unique index if not exists lesson_requests_slot_uq on lesson_requests (teacher, lesson_date, hour)
  where status in ('pending', 'approved', 'proposed');

create table if not exists audit_log (
  id bigint generated always as identity primary key,
  user_id bigint references users (id) on delete set null,
  action text not null,
  detail text not null default '',
  created_at timestamptz not null default now()
);

-- Link the earlier tables to real accounts.
alter table moedb_requests add column if not exists student_id bigint references users (id) on delete cascade;
alter table moedb_requests add column if not exists coordinator_note text not null default '';
alter table teacher_messages add column if not exists student_id bigint references users (id) on delete cascade;
alter table teacher_messages add column if not exists from_teacher boolean not null default false;
alter table teacher_messages add column if not exists read_at timestamptz;

-- The demo admin account.
insert into users (role, name) values ('admin', 'הנהלת בית הספר') on conflict do nothing;

-- Remove the guestbook test page's table.
drop table if exists guestbook;
