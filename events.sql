-- Safe to run again, even if you already ran the earlier events.sql
create table if not exists qa_events(id bigint generated always as identity primary key, name text not null, date date not null, open boolean not null default true);
alter table qa_events enable row level security;
alter table qa_attendance add column if not exists event_id bigint references qa_events;
alter table qa_attendance drop constraint if exists qa_attendance_person_id_date_key;
create unique index if not exists qa_attendance_person_event on qa_attendance(person_id,event_id);
