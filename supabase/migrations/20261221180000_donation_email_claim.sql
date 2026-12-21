-- Email event records use a negative lease deadline or a positive acceptance timestamp.
grant update (processed) on public.adf_donation_events to service_role;

create function public.adf_claim_donation_email(p_id text, p_now bigint, p_until bigint)
returns text language plpgsql security invoker set search_path = '' as $$
begin
  insert into public.adf_donation_events as event(id, processed)
    values (p_id, -p_until)
    on conflict (id) do update set processed = excluded.processed
    where event.processed between -p_now and 0;
  if found then
    return 'claimed';
  end if;
  if exists (select 1 from public.adf_donation_events where id = p_id and processed > 0) then
    return 'sent';
  end if;
  return 'busy';
end;
$$;

revoke all on function public.adf_claim_donation_email(text,bigint,bigint)
  from public, anon, authenticated;
grant execute on function public.adf_claim_donation_email(text,bigint,bigint) to service_role;
