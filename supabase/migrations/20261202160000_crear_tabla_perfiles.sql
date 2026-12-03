-- Perfiles: una fila por usuario de Supabase Auth (nombre y rol).
-- Los roles se asignan fuera de la app (SQL / service role): nadie puede cambiar su propio rol.

create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

create table public.perfiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nombre text not null check (char_length(btrim(nombre)) > 0),
  rol text not null default 'empleado' check (rol in ('empleado', 'aprobador')),
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);

alter table public.perfiles enable row level security;

-- Privilegios: anon no tiene nada. authenticated solo lee y edita la columna nombre.
-- Sin privilegio de UPDATE sobre "rol", un usuario no puede cambiarse el rol aunque la política lo deje editar su fila.
revoke all on table public.perfiles from anon, authenticated;
grant select on table public.perfiles to authenticated;
grant update (nombre) on table public.perfiles to authenticated;

-- Helper: ¿el usuario actual es aprobador? security definer para leer perfiles sin recursión de RLS.
create function private.es_aprobador()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.perfiles
    where id = (select auth.uid())
      and rol = 'aprobador'
  );
$$;

revoke all on function private.es_aprobador() from public, anon;
grant execute on function private.es_aprobador() to authenticated;

-- Trigger: crea el perfil al registrarse un usuario.
create function private.crear_perfil_para_usuario()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.perfiles (id, nombre)
  values (
    new.id,
    coalesce(
      nullif(btrim(new.raw_user_meta_data ->> 'nombre'), ''),
      nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
      'Usuario'
    )
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke all on function private.crear_perfil_para_usuario() from public, anon, authenticated;

create trigger crear_perfil_al_registrarse
  after insert on auth.users
  for each row execute function private.crear_perfil_para_usuario();

-- Trigger: mantiene actualizado_en.
create function private.tocar_actualizado_en()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.actualizado_en := now();
  return new;
end;
$$;

revoke all on function private.tocar_actualizado_en() from public, anon;
grant execute on function private.tocar_actualizado_en() to authenticated;

create trigger perfiles_tocar_actualizado_en
  before update on public.perfiles
  for each row execute function private.tocar_actualizado_en();

-- Backfill: perfiles para los usuarios que ya existen (idempotente).
insert into public.perfiles (id, nombre)
select
  u.id,
  coalesce(
    nullif(btrim(u.raw_user_meta_data ->> 'nombre'), ''),
    nullif(split_part(coalesce(u.email, ''), '@', 1), ''),
    'Usuario'
  )
from auth.users u
on conflict (id) do nothing;

-- Políticas.
-- SELECT: cada usuario ve su propio perfil (la vista del aprobador se amplía en la migración de gastos).
create policy "perfiles_select_propio"
  on public.perfiles for select
  to authenticated
  using ((select auth.uid()) = id);

-- INSERT: sin política a propósito. Los perfiles los crea solo el trigger de registro.

-- UPDATE: el usuario edita su propia fila; el rol queda bloqueado por privilegios de columna.
create policy "perfiles_update_propio"
  on public.perfiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- DELETE: sin política a propósito. El perfil se borra en cascada al borrar el usuario de auth.users.
