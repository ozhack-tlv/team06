-- Messages from students to teachers (and private lesson requests).
-- One-way for now: teachers can't log in yet, so there are no replies.
create table if not exists teacher_messages (
  id bigint generated always as identity primary key,
  cls text not null,                           -- e.g. 'יא1'
  student_name text not null check (char_length(student_name) between 1 and 80),
  teacher text not null check (char_length(teacher) between 1 and 80),
  kind text not null default 'msg' check (kind in ('msg', 'lesson')),
  body text not null check (char_length(body) between 1 and 1000),
  sent_on date not null,
  created_at timestamptz not null default now()
);

create index if not exists teacher_messages_student_idx on teacher_messages (cls, student_name);
create index if not exists teacher_messages_teacher_idx on teacher_messages (teacher);
