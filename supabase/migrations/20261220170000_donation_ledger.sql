-- Managed by the server-only donation handler. All amounts are integer paise.
create table public.adf_donations (
  reference text primary key,
  token_hash text not null unique,
  fingerprint text not null,
  mode text not null check (mode in ('live','test')),
  amount integer not null check (amount between 1000 and 100000000),
  cause text not null,
  donor text not null,
  created bigint not null,
  order_id text unique,
  payment_id text unique,
  status text not null default 'created' check (status in
    ('created','pending','authorized','captured','failed','cancelled','expired')),
  verified bigint,
  version integer not null default 0,
  check ((status = 'captured' and order_id is not null and payment_id is not null and verified is not null)
      or (status <> 'captured' and payment_id is null and verified is null))
);
create table public.adf_donation_events (id text primary key, processed bigint not null);
create table public.adf_donation_limits (bucket text primary key, hits integer not null, expires bigint not null);
create index adf_limits_expiry on public.adf_donation_limits(expires);

alter table public.adf_donations enable row level security;
alter table public.adf_donation_events enable row level security;
alter table public.adf_donation_limits enable row level security;
revoke all on public.adf_donations, public.adf_donation_events, public.adf_donation_limits
  from public, anon, authenticated, service_role;
grant select, insert on public.adf_donations, public.adf_donation_events to service_role;
grant update (order_id, status, payment_id, verified, version) on public.adf_donations to service_role;
grant select, insert, update, delete on public.adf_donation_limits to service_role;

-- Increment and occasionally clear expired counters in a single network request.
create function public.adf_hit(p_bucket text, p_minute bigint)
returns integer language plpgsql security invoker set search_path = '' as $$
declare count_hits integer;
begin
  insert into public.adf_donation_limits as l(bucket,hits,expires)
  values (p_bucket,1,p_minute+2)
  on conflict (bucket) do update set hits=l.hits+1 returning hits into count_hits;
  if random() < 0.02 then
    delete from public.adf_donation_limits where expires < p_minute;
  end if;
  return count_hits;
end;
$$;

-- A delayed capture can supersede an earlier cancellation. Stale polls cannot
-- downgrade a receipt, and concurrent captures return the same persisted row.
create function public.adf_transition(p_reference text, p_version integer, p_status text,
  p_payment text, p_verified bigint)
returns setof public.adf_donations language plpgsql security invoker set search_path = '' as $$
begin
  return query update public.adf_donations as d
    set status=p_status, payment_id=p_payment, verified=p_verified, version=d.version+1
    where d.reference=p_reference and d.status <> 'captured'
      and (d.version=p_version or p_status='captured')
      and d.status is distinct from p_status returning d.*;
  if not found then
    return query select * from public.adf_donations where reference=p_reference;
  end if;
end;
$$;
revoke all on function public.adf_hit(text,bigint),
  public.adf_transition(text,integer,text,text,bigint) from public, anon, authenticated;
grant execute on function public.adf_hit(text,bigint),
  public.adf_transition(text,integer,text,text,bigint) to service_role;
