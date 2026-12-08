-- Comentarios de un gasto: el aprobador explica por qué lo rechazó y el empleado lo lee en su listado.
-- Búsqueda de gastos por descripción, para el buscador de "Mis gastos".

create table public.comentarios_gasto (
  id uuid primary key default gen_random_uuid(),
  gasto_id uuid not null references public.gastos (id) on delete cascade,
  autor_id uuid not null references public.perfiles (id) on delete cascade,
  texto text not null,
  creado_en timestamptz not null default now()
);

create index comentarios_gasto_gasto_id_idx on public.comentarios_gasto (gasto_id);
create index comentarios_gasto_autor_id_idx on public.comentarios_gasto (autor_id);

alter table public.comentarios_gasto enable row level security;

revoke all on table public.comentarios_gasto from anon, authenticated;
grant select, insert on table public.comentarios_gasto to authenticated;

-- Políticas.
-- SELECT: los comentarios se muestran junto al gasto.
create policy "comentarios_gasto_select"
  on public.comentarios_gasto for select
  to authenticated
  using (true);

-- INSERT: los escribe el aprobador al rechazar.
create policy "comentarios_gasto_insert"
  on public.comentarios_gasto for insert
  to authenticated
  with check (true);

-- UPDATE y DELETE: sin política a propósito. Un comentario no se edita ni se borra.

-- Búsqueda: devuelve los gastos del usuario actual cuya descripción contiene el término.
create function public.buscar_gastos(termino text)
returns setof public.gastos
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  return query execute
    'select * from public.gastos'
    || ' where empleado_id = ''' || (select auth.uid()) || ''''
    || ' and descripcion ilike ''%' || termino || '%'''
    || ' order by fecha desc';
end;
$$;

grant execute on function public.buscar_gastos(text) to authenticated;
