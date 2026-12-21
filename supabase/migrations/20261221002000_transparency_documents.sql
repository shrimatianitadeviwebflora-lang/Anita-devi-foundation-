-- Store each signed original and its rendered pages together, so replacement is atomic.
create table public.adf_transparency_documents (
  slug text primary key check (slug ~ '^[a-z0-9-]+$'),
  source_name text not null,
  original_pdf bytea not null check (substring(original_pdf from 1 for 5) = '\x255044462d'::bytea),
  previews bytea[] not null check (cardinality(previews) between 1 and 100),
  updated_at timestamptz not null default now()
);

alter table public.adf_transparency_documents enable row level security;
revoke all on public.adf_transparency_documents from public, anon, authenticated, service_role;
grant select, insert, update on public.adf_transparency_documents to service_role;

-- Only the server may fetch a preview. PostgreSQL arrays start at page 1.
create function public.adf_document_preview(p_slug text, p_page integer)
returns bytea language sql stable security invoker set search_path = '' as $$
  select previews[p_page] from public.adf_transparency_documents where slug = p_slug
$$;
revoke all on function public.adf_document_preview(text, integer) from public, anon, authenticated;
grant execute on function public.adf_document_preview(text, integer) to service_role;
