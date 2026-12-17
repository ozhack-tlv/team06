-- Lost and found: items that students found (with an optional photo) and comments on them.
create table if not exists lf_items (
  id bigint generated always as identity primary key,
  title text not null check (char_length(title) between 1 and 100),
  description text not null default '' check (char_length(description) <= 500),
  location text not null check (char_length(location) between 1 and 100),
  found_on date not null,
  posted_by text not null check (char_length(posted_by) between 1 and 100),
  icon text not null default 'box',
  color text not null default '#6b7280',
  image text,                                  -- small photo as a data URL (resized in the browser)
  status text not null default 'open' check (status in ('open', 'claimed')),
  created_at timestamptz not null default now()
);

create table if not exists lf_comments (
  id bigint generated always as identity primary key,
  item_id bigint not null references lf_items (id) on delete cascade,
  author text not null check (char_length(author) between 1 and 100),
  body text not null check (char_length(body) between 1 and 500),
  written_on date not null,
  created_at timestamptz not null default now()
);

create index if not exists lf_comments_item_idx on lf_comments (item_id);

-- 3 example items so the board isn't empty on the first day.
with keys as (
  insert into lf_items (title, description, location, found_on, posted_by, icon, color, status) values
    ('צרור מפתחות עם מחזיק כחול', 'נמצא ליד הכניסה לבניין A, יום שלישי בבוקר.', 'בניין A, קומת קרקע', '2026-12-10', 'לירון, ט׳2', 'key', '#2563eb', 'open')
  returning id
), lunch as (
  insert into lf_items (title, description, location, found_on, posted_by, icon, color, status) values
    ('קופסת אוכל ירוקה', 'נשכחה בחדר האוכל, יש עליה מדבקת דינוזאור.', 'חדר אוכל', '2026-12-14', 'תמר, ז׳3', 'box', '#16a34a', 'open')
  returning id
), bottle as (
  insert into lf_items (title, description, location, found_on, posted_by, icon, color, status) values
    ('בקבוק מים שקוף עם מדבקות', 'נמצא במגרש הספורט אחרי האימון.', 'מגרש הספורט', '2026-12-08', 'עומר, יא2', 'bottle', '#0891b2', 'claimed')
  returning id
)
insert into lf_comments (item_id, author, body, written_on)
select id, 'דניאל, ז׳1', 'זה לא שלי, אבל ראיתי דומה אצל חברה שלי בכיתה — אשאל אותה', date '2026-12-14' from lunch
union all
select id, 'נויה, יא1', 'זה שלי! יש עליו מדבקה של להקה, אפשר לקחת?', date '2026-12-09' from bottle
union all
select id, 'עומר, יא2', 'כן, בוא/י אליי אחרי השיעור הבא', date '2026-12-09' from bottle;
-- (the "keys" insert runs too, even though it has no comments: Postgres always runs inserts inside "with")
