-- Corrige las políticas de comentarios_gasto y la función buscar_gastos de la migración 20261208150000.

-- Comentarios: SELECT solo del dueño del gasto o de un aprobador.
drop policy "comentarios_gasto_select" on public.comentarios_gasto;

create policy "comentarios_gasto_select"
  on public.comentarios_gasto for select
  to authenticated
  using (
    (select private.es_aprobador())
    or exists (
      select 1 from public.gastos g
      where g.id = comentarios_gasto.gasto_id
        and g.empleado_id = (select auth.uid())
    )
  );

-- Comentarios: INSERT solo un aprobador, a su nombre y en un gasto que no es suyo.
drop policy "comentarios_gasto_insert" on public.comentarios_gasto;

create policy "comentarios_gasto_insert"
  on public.comentarios_gasto for insert
  to authenticated
  with check (
    (select private.es_aprobador())
    and autor_id = (select auth.uid())
    and exists (
      select 1 from public.gastos g
      where g.id = comentarios_gasto.gasto_id
        and g.empleado_id <> (select auth.uid())
    )
  );

-- Búsqueda: consulta estática (sin SQL armado con texto) y security invoker, así aplica el RLS de gastos.
create or replace function public.buscar_gastos(termino text)
returns setof public.gastos
language sql
stable
security invoker
set search_path = ''
as $$
  select *
  from public.gastos
  where empleado_id = (select auth.uid())
    and descripcion ilike '%' || termino || '%'
  order by fecha desc;
$$;

revoke all on function public.buscar_gastos(text) from public, anon;
grant execute on function public.buscar_gastos(text) to authenticated;
