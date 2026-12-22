create table qa_admins(id bigint generated always as identity primary key, username text unique not null, hash text not null, token text);
create table qa_persons(id bigint generated always as identity primary key, uid text generated always as ('QA-'||lpad(id::text,greatest(4,length(id::text)),'0')) stored, name text not null, photo text, active boolean not null default true);
create table qa_scanners(id bigint generated always as identity primary key, name text not null, token text, active boolean not null default true);
create unique index on qa_scanners(lower(name));
create table qa_qr_codes(person_id bigint primary key references qa_persons, code text unique not null);
create table qa_attendance(id bigint generated always as identity primary key, person_id bigint not null references qa_persons, date date not null, time time not null, status text not null, scanner text, unique(person_id,date));
create table qa_logs(id bigint generated always as identity primary key, at text, actor text, action text);
-- RLS on with no policies: only the server's secret key can read or write
alter table qa_admins enable row level security;
alter table qa_persons enable row level security;
alter table qa_scanners enable row level security;
alter table qa_qr_codes enable row level security;
alter table qa_attendance enable row level security;
alter table qa_logs enable row level security;
