-- Moed B (make-up exam) requests: a student asks, the grade coordinator approves or rejects,
-- and approved requests become the list for the exam supervisor.
create table if not exists moedb_requests (
  id bigint generated always as identity primary key,
  grade text not null,                        -- e.g. 'יא'
  cls text not null,                          -- e.g. 'יא1'
  student_name text not null check (char_length(student_name) between 1 and 80),
  exam_title text not null check (char_length(exam_title) between 1 and 200),
  exam_date date not null,
  moedb_date date not null,
  reason text not null check (char_length(reason) between 1 and 80),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

create index if not exists moedb_requests_grade_idx on moedb_requests (grade);
