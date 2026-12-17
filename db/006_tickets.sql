-- Support tickets: faults (broken equipment, cleanliness...) and requests to the secretary.
create table tickets (
  id serial primary key,
  student_id int not null references users(id) on delete cascade,
  kind text not null check (kind in ('fault','secretary','other')),
  place text not null default '',
  title text not null,
  body text not null default '',
  status text not null default 'open' check (status in ('open','in_progress','done')),
  admin_note text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index tickets_student_idx on tickets (student_id, created_at desc);
create index tickets_status_idx on tickets (status, created_at desc);
