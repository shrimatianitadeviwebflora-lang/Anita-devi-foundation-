-- Server-only consent and durable delivery. No policies grant browser access.
create table public.adf_meta_consents (id text primary key, revoked boolean not null default false);
create table public.adf_meta_contexts (
  reference text primary key references public.adf_donations(reference),
  consent_id text not null references public.adf_meta_consents(id), payload text not null
);
create table public.adf_meta_outbox (
  id text primary key, consent_id text not null references public.adf_meta_consents(id),
  payload text not null, state text not null default 'pending' check(state in ('pending','sent','dead')),
  attempts integer not null default 0, next_attempt bigint not null default 0,
  lease bigint not null default 0, result text not null default ''
);
create index adf_meta_due on public.adf_meta_outbox(state,next_attempt,lease);
create index adf_meta_context_consent on public.adf_meta_contexts(consent_id);
create index adf_meta_outbox_consent on public.adf_meta_outbox(consent_id);
alter table public.adf_meta_consents enable row level security;
alter table public.adf_meta_contexts enable row level security;
alter table public.adf_meta_outbox enable row level security;
revoke all on public.adf_meta_consents,public.adf_meta_contexts,public.adf_meta_outbox from public,anon,authenticated,service_role;
grant select,insert,update,delete on public.adf_meta_consents,public.adf_meta_contexts,public.adf_meta_outbox to service_role;

create function public.adf_meta_consent(p_id text) returns boolean language plpgsql security invoker set search_path='' as $$
begin
  insert into public.adf_meta_consents(id) values(p_id) on conflict do nothing;
  return (select not revoked from public.adf_meta_consents where id=p_id);
end; $$;
create function public.adf_meta_revoke(p_id text) returns void language plpgsql security invoker set search_path='' as $$
begin
  insert into public.adf_meta_consents(id,revoked) values(p_id,true) on conflict(id) do update set revoked=true;
  delete from public.adf_meta_contexts where consent_id=p_id;
  update public.adf_meta_outbox set state='dead',payload='{}',result='consent_revoked' where consent_id=p_id;
end; $$;
create function public.adf_meta_context(p_reference text,p_consent text,p_payload text) returns void language plpgsql security invoker set search_path='' as $$
begin
  -- Serialize with withdrawal so a late writer cannot retain matching data
  -- after the revoke transaction has removed it.
  perform 1 from public.adf_meta_consents where id=p_consent and not revoked for update;
  if found then
    insert into public.adf_meta_contexts(reference,consent_id,payload)
      values(p_reference,p_consent,p_payload) on conflict do nothing;
  end if;
end;
$$;
create function public.adf_meta_read_context(p_reference text) returns text language sql security invoker set search_path='' as $$
  select c.payload from public.adf_meta_contexts c join public.adf_meta_consents s on s.id=c.consent_id
  where c.reference=p_reference and not s.revoked;
$$;
create function public.adf_meta_enqueue(p_id text,p_consent text,p_payload text) returns void language plpgsql security invoker set search_path='' as $$
begin
  perform 1 from public.adf_meta_consents where id=p_consent and not revoked for update;
  if found then
    insert into public.adf_meta_outbox(id,consent_id,payload)
      values(p_id,p_consent,p_payload) on conflict do nothing;
  end if;
end;
$$;
create function public.adf_meta_due(p_now bigint) returns table(id text,consent_id text,payload text,attempts integer)
language sql security invoker set search_path='' as $$
  select o.id,o.consent_id,o.payload,o.attempts from public.adf_meta_outbox o join public.adf_meta_consents s on s.id=o.consent_id
  where o.state='pending' and not s.revoked and o.next_attempt<=p_now and o.lease<=p_now order by o.next_attempt limit 10;
$$;
create function public.adf_meta_claim(p_id text,p_now bigint,p_until bigint) returns boolean language plpgsql security invoker set search_path='' as $$
begin
  update public.adf_meta_outbox o set lease=p_until,attempts=attempts+1
  where o.id=p_id and o.state='pending' and o.lease<=p_now and o.next_attempt<=p_now
  and exists(select 1 from public.adf_meta_consents s where s.id=o.consent_id and not s.revoked);
  return found;
end; $$;
create function public.adf_meta_finish(p_id text,p_lease bigint,p_state text,p_next bigint,p_result text) returns void language sql security invoker set search_path='' as $$
  update public.adf_meta_outbox set state=p_state,next_attempt=p_next,lease=0,result=p_result,
    payload=case when p_state='pending' then payload else '{}' end
  where id=p_id and lease=p_lease and state='pending';
$$;
create function public.adf_meta_captures(p_since bigint) returns table(reference text,payment_id text,amount integer,verified bigint,mode text)
language sql security invoker set search_path='' as $$
  select d.reference,d.payment_id,d.amount,d.verified,d.mode from public.adf_donations d
  join public.adf_meta_contexts c on c.reference=d.reference join public.adf_meta_consents s on s.id=c.consent_id
  where d.status='captured' and not s.revoked and d.verified>p_since
  and not exists(select 1 from public.adf_meta_outbox o where o.id='donate:' || d.payment_id) limit 10;
$$;
create function public.adf_meta_prune(p_since bigint) returns void language sql security invoker set search_path='' as $$
  delete from public.adf_meta_contexts where reference in
  (select reference from public.adf_donations where coalesce(verified,created)<p_since);
$$;
revoke all on function public.adf_meta_consent(text), public.adf_meta_revoke(text), public.adf_meta_context(text,text,text),
 public.adf_meta_read_context(text), public.adf_meta_enqueue(text,text,text), public.adf_meta_due(bigint),
 public.adf_meta_claim(text,bigint,bigint), public.adf_meta_finish(text,bigint,text,bigint,text), public.adf_meta_captures(bigint), public.adf_meta_prune(bigint)
 from public,anon,authenticated;
grant execute on function public.adf_meta_consent(text), public.adf_meta_revoke(text), public.adf_meta_context(text,text,text),
 public.adf_meta_read_context(text), public.adf_meta_enqueue(text,text,text), public.adf_meta_due(bigint),
 public.adf_meta_claim(text,bigint,bigint), public.adf_meta_finish(text,bigint,text,bigint,text), public.adf_meta_captures(bigint), public.adf_meta_prune(bigint)
 to service_role;
