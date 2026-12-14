-- Ration Desk: the tables for Level 2.
-- Run this in the Neon SQL editor, or with: psql "$DATABASE_URL" -f db/schema.sql
-- Safe to run again: nothing is dropped.

create table if not exists families (
  cnic text primary key,
  name text not null,
  phone text not null,
  area text not null check (area in ('Naya Nazimabad', 'Orangi', 'Korangi', 'Lyari', 'Malir')),
  members int not null check (members between 1 and 20),
  income int not null check (income >= 0),
  status text not null check (status in ('eligible', 'review', 'not_eligible')),
  approved_by text,
  approved_at timestamptz,
  registered_at timestamptz not null default now()
);

create table if not exists stock (
  item text primary key check (item in ('flour', 'rice', 'sugar', 'oil', 'daal')),
  quantity int not null default 0 check (quantity >= 0)
);

insert into stock (item) values ('flour'), ('rice'), ('sugar'), ('oil'), ('daal')
on conflict (item) do nothing;

create table if not exists rations (
  id bigserial primary key,
  slip text unique not null,
  cnic text not null references families (cnic),
  given_on date not null,
  month text not null check (month ~ '^\d{4}-\d{2}$'),
  flour int not null check (flour >= 0),
  rice int not null check (rice >= 0),
  sugar int not null check (sugar >= 0),
  oil int not null check (oil >= 0),
  daal int not null check (daal >= 0),
  created_at timestamptz not null default now(),
  unique (cnic, month)
);

create table if not exists desk_state (
  id int primary key check (id = 1),
  slip_count int not null default 0 check (slip_count >= 0)
);

insert into desk_state (id) values (1) on conflict (id) do nothing;
