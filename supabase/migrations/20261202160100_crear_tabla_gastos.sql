-- Gastos: cada gasto pertenece a un empleado (perfiles.id).
-- La regla de la fecha (no futura, máximo 60 días) NO va en la base: la valida la aplicación.

create table public.gastos (
  id uuid primary key default gen_random_uuid(),
  empleado_id uuid not null references public.perfiles (id) on delete cascade,
  fecha date not null,
  categoria text not null check (categoria in ('transporte', 'alimentacion', 'hospedaje', 'materiales', 'otros')),
  descripcion text not null check (char_length(descripcion) between 10 and 200),
  monto_centavos integer not null check (monto_centavos > 0),
  estado text not null default 'borrador' check (estado in ('borrador', 'enviado', 'aprobado', 'rechazado', 'pagado')),
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  -- Tope por categoría, en centavos.
  constraint gastos_tope_por_categoria check (
    monto_centavos <= case categoria
      when 'transporte' then 20000
      when 'alimentacion' then 10000
      when 'hospedaje' then 50000
      when 'materiales' then 30000
      when 'otros' then 15000
    end
  )
);

create index gastos_empleado_id_idx on public.gastos (empleado_id);
create index gastos_estado_idx on public.gastos (estado);

alter table public.gastos enable row level security;

revoke all on table public.gastos from anon, authenticated;
grant select, insert, update, delete on table public.gastos to authenticated;

-- Trigger BEFORE UPDATE: fija las transiciones permitidas.
-- Las políticas UPDATE se combinan con OR (y USING / WITH CHECK se combinan por separado),
-- así que este trigger es quien garantiza la regla completa.
-- Sesiones sin usuario (service role / SQL directo) no se restringen aquí.
create function private.validar_actualizacion_gasto()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
begin
  if v_uid is null then
    new.actualizado_en := now();
    return new;
  end if;

  -- Para cualquier usuario: id y creado_en no cambian.
  if new.id is distinct from old.id or new.creado_en is distinct from old.creado_en then
    raise exception 'No se pueden modificar id ni creado_en' using errcode = '42501';
  end if;

  if old.empleado_id = v_uid then
    -- Dueño: solo edita borradores y los deja en borrador o enviado. Nunca usa la vía del aprobador.
    if old.estado <> 'borrador' or new.estado not in ('borrador', 'enviado') then
      raise exception 'El dueño solo puede editar borradores y dejarlos en borrador o enviado' using errcode = '42501';
    end if;
    if new.empleado_id is distinct from old.empleado_id then
      raise exception 'No se puede cambiar el empleado del gasto' using errcode = '42501';
    end if;
  else
    -- No dueño: solo un aprobador, y solo enviado -> aprobado/rechazado sin tocar otras columnas.
    if not private.es_aprobador() then
      raise exception 'Sin permiso para modificar este gasto' using errcode = '42501';
    end if;
    if old.estado <> 'enviado' or new.estado not in ('aprobado', 'rechazado') then
      raise exception 'El aprobador solo puede pasar un gasto de enviado a aprobado o rechazado' using errcode = '42501';
    end if;
    if (old.empleado_id, old.fecha, old.categoria, old.descripcion, old.monto_centavos)
       is distinct from
       (new.empleado_id, new.fecha, new.categoria, new.descripcion, new.monto_centavos) then
      raise exception 'Al aprobar o rechazar solo puede cambiar el estado' using errcode = '42501';
    end if;
  end if;

  new.actualizado_en := now();
  return new;
end;
$$;

revoke all on function private.validar_actualizacion_gasto() from public, anon;
grant execute on function private.validar_actualizacion_gasto() to authenticated;

create trigger gastos_validar_actualizacion
  before update on public.gastos
  for each row execute function private.validar_actualizacion_gasto();

-- Políticas.
-- SELECT: cada usuario ve los suyos; el aprobador ve todos.
create policy "gastos_select_propios_o_aprobador"
  on public.gastos for select
  to authenticated
  using (
    (select auth.uid()) = empleado_id
    or (select private.es_aprobador())
  );

-- INSERT: solo gastos propios y en borrador.
create policy "gastos_insert_propios_borrador"
  on public.gastos for insert
  to authenticated
  with check (
    (select auth.uid()) = empleado_id
    and estado = 'borrador'
  );

-- UPDATE (dueño): solo sus borradores; quedan en borrador o enviado; no cambia el empleado.
create policy "gastos_update_propios_borrador"
  on public.gastos for update
  to authenticated
  using (
    (select auth.uid()) = empleado_id
    and estado = 'borrador'
  )
  with check (
    (select auth.uid()) = empleado_id
    and estado in ('borrador', 'enviado')
  );

-- UPDATE (aprobador): solo gastos enviados que no son suyos; pasan a aprobado o rechazado.
-- El trigger gastos_validar_actualizacion impide tocar otras columnas.
-- Nadie marca gastos como 'pagado': ninguna política ni transición lo permite.
create policy "gastos_update_aprobador"
  on public.gastos for update
  to authenticated
  using (
    (select private.es_aprobador())
    and estado = 'enviado'
    and empleado_id <> (select auth.uid())
  )
  with check (
    (select private.es_aprobador())
    and estado in ('aprobado', 'rechazado')
    and empleado_id <> (select auth.uid())
  );

-- DELETE: solo los propios en borrador.
create policy "gastos_delete_propios_borrador"
  on public.gastos for delete
  to authenticated
  using (
    (select auth.uid()) = empleado_id
    and estado = 'borrador'
  );

-- Perfiles: el aprobador ve los perfiles de los dueños de los gastos (mínimo necesario para mostrar nombres).
-- Se reemplaza la política de solo lectura propia por una única política que cubre ambos casos.
drop policy "perfiles_select_propio" on public.perfiles;

create policy "perfiles_select_propio_o_duenos_de_gastos"
  on public.perfiles for select
  to authenticated
  using (
    (select auth.uid()) = id
    or (
      (select private.es_aprobador())
      and exists (
        select 1 from public.gastos g where g.empleado_id = perfiles.id
      )
    )
  );
