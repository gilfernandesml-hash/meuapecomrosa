-- Exclui um lead e seu histórico dependente em uma única transação.
-- Eventos e sessões permanecem para métricas, mas são anonimizados pelos FKs on delete set null.
begin;

create or replace function public.delete_admin_lead(p_lead_id uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
declare deleted boolean;
begin
  if not public.is_admin() then
    raise exception 'not authorized' using errcode = '42501';
  end if;

  delete from public.lead_interactions where lead_id = p_lead_id;
  delete from public.leads where id = p_lead_id returning true into deleted;
  return coalesce(deleted, false);
end;
$$;

revoke all on function public.delete_admin_lead(uuid) from public, anon;
grant execute on function public.delete_admin_lead(uuid) to authenticated, service_role;

commit;
